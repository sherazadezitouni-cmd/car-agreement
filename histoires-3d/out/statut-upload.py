# Ancienne version (Mac). Utilise plutôt : node out/statut-upload.mjs <id>  (Mac et Windows, clé lue dans .env).
import json, os, sys, time, urllib.request
rid = sys.argv[1]
for _ in range(40):
    req = urllib.request.Request(f"https://api.upload-post.com/api/uploadposts/status?request_id={rid}", headers={"Authorization": "Apikey " + os.environ["UPLOAD_POST_KEY"]})
    d = json.loads(urllib.request.urlopen(req).read().decode(), strict=False)
    if d.get("status") != "processing":
        break
    time.sleep(10)
print(d.get("status"))
for r in d.get("results", []):
    print(r.get("platform"), "ok" if r.get("success") else r.get("status"), r.get("post_url") or r.get("url"), r.get("error") or r.get("error_message") or "", "miniature:", r.get("thumbnail_set"), "(en attente)" if r.get("thumbnail_pending") else "")
if os.environ.get("BRUT"):
    print(json.dumps({k: v for k, v in d.items() if "key" not in k.lower()}, ensure_ascii=False)[:3000])
