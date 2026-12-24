#!/usr/bin/env python3
"""
فاحص ومصلح روابط صور موقع مسار (Masar-map)
يفحص كل رابط مباشرة وعبر وكيل wsrv.nl باستخدام عدة خيوط متوازية (سريع جداً).

طريقة التشغيل على جهازك:
    python check_masar_links.py

المخرجات:
    - masar_destinations_images_verified.json  (النسخة المنقحة الجاهزة للرفع إلى GitHub)
    - broken_links_report.csv                  (تقرير بالروابط التالفة والوجهات المتأثرة)
"""
import csv
import json
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

INPUT_FILE = Path("masar_destinations_images.json")
OUTPUT_JSON = Path("masar_destinations_images_verified.json")
REPORT_CSV = Path("broken_links_report.csv")

TIMEOUT = 10
MAX_WORKERS = 20
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)


def wsrv_url(url: str) -> str:
    return "https://wsrv.nl/?w=1280&output=jpg&q=82&url=" + urllib.parse.quote(url, safe="")


def check_one(url: str) -> dict:
    """يرجع حالة الرابط: ok_proxy / ok_direct / broken"""
    def probe(target: str) -> tuple[bool, int | str]:
        req = urllib.request.Request(
            target,
            method="HEAD",
            headers={"User-Agent": USER_AGENT, "Accept": "image/*,*/*;q=0.8"},
        )
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                ct = (resp.headers.get("Content-Type") or "").lower()
                if 200 <= resp.status < 300 and (ct.startswith("image/") or "octet-stream" in ct or ct == ""):
                    return True, resp.status
                return False, f"HTTP {resp.status} ({ct})"
        except urllib.error.HTTPError as e:
            if e.code in (403, 405):
                # بعض الخوادم ترفض HEAD وتقبل GET
                req_get = urllib.request.Request(
                    target,
                    method="GET",
                    headers={"User-Agent": USER_AGENT, "Range": "bytes=0-1024"},
                )
                try:
                    with urllib.request.urlopen(req_get, timeout=TIMEOUT) as resp2:
                        ct2 = (resp2.headers.get("Content-Type") or "").lower()
                        if 200 <= resp2.status < 300 and ("image/" in ct2 or "octet-stream" in ct2):
                            return True, resp2.status
                        return False, f"HTTP {resp2.status} ({ct2})"
                except Exception as e2:
                    return False, str(e2)[:80]
            return False, f"HTTP {e.code}"
        except Exception as e:
            return False, str(e)[:80]

    ok_p, info_p = probe(wsrv_url(url))
    if ok_p:
        return {"url": url, "status": "ok_proxy", "detail": str(info_p)}

    ok_d, info_d = probe(url)
    if ok_d:
        return {"url": url, "status": "ok_direct", "detail": f"proxy_err={info_p} | direct={info_d}"}

    return {"url": url, "status": "broken", "detail": f"proxy={info_p} | direct={info_d}"}


def main():
    if not INPUT_FILE.exists():
        print(f"خطأ: لم يتم العثور على الملف {INPUT_FILE}")
        return

    with INPUT_FILE.open(encoding="utf-8") as f:
        data = json.load(f)

    dests = data.get("destinations", [])
    unique_urls = sorted({u for d in dests for u in d.get("images", [])})
    print(f"جاري فحص {len(unique_urls)} رابطاً فريداً عبر {len(dests)} وجهة...")

    results = {}
    done = 0
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as ex:
        futures = {ex.submit(check_one, u): u for u in unique_urls}
        for fut in as_completed(futures):
            res = fut.result()
            results[res["url"]] = res
            done += 1
            if done % 100 == 0 or done == len(unique_urls):
                print(f"  تم فحص {done}/{len(unique_urls)}...")

    broken_rows = []
    ok_proxy_cnt = ok_direct_cnt = broken_cnt = 0

    for d in dests:
        kept = []
        for u in d.get("images", []):
            r = results[u]
            if r["status"] == "ok_proxy":
                kept.append(u)
                ok_proxy_cnt += 1
            elif r["status"] == "ok_direct":
                kept.append(u)
                ok_direct_cnt += 1
                broken_rows.append([d["id"], d["name"], d["governorate"], "wsrv_blocked_direct_ok", u, r["detail"]])
            else:
                broken_cnt += 1
                broken_rows.append([d["id"], d["name"], d["governorate"], "broken", u, r["detail"]])

        d["images"] = kept
        d["status"] = "completed" if kept else "missing_no_indexed_images"

    data["completed_with_images_count"] = sum(1 for d in dests if d.get("images"))
    data["missing_images_count"] = sum(1 for d in dests if not d.get("images"))

    with OUTPUT_JSON.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with REPORT_CSV.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["id", "destination", "governorate", "issue_type", "url", "detail"])
        w.writerows(broken_rows)

    print("\n=== ملخص الفحص ===")
    print(f"يعمل عبر wsrv.nl: {ok_proxy_cnt}")
    print(f"يعمل مباشرة فقط (محظور في wsrv.nl): {ok_direct_cnt}")
    print(f"روابط تالفة تم حذفها: {broken_cnt}")
    print(f"الوجهات المكتملة: {data['completed_with_images_count']}")
    print(f"الوجهات بدون صور: {data['missing_images_count']}")
    print(f"\nتم الحفظ: {OUTPUT_JSON} و {REPORT_CSV}")


if __name__ == "__main__":
    main()
