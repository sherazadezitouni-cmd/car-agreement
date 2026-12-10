#!/bin/bash
# Ancienne version, Mac seulement (gardée pour les anciens studios). Utilise plutôt : node out/envoi-short.mjs (Mac et Windows).
# envoi-short.sh <vidéo> <id> <now|AAAA-MM-JJTHH:MM:SS> <légende TikTok> <titre YouTube> <description YouTube> [couverture YouTube]
V="$1"; ID="$2"; QUAND="$3"; TT="$4"; YT="$5"; DESC="$6"; COUV="$7"
RID="short-$ID-$(date +%s)"
# PLATEFORMES="youtube" pour n'envoyer que sur YouTube (par défaut : youtube et tiktok).
# PROFIL = profil Upload-Post (par défaut « default ») ; PLAYLIST = id de playlist YouTube (facultatif).
args=(-F "user=${PROFIL:-default}")
for P in ${PLATEFORMES:-youtube tiktok}; do args+=(-F "platform[]=$P"); done
args+=(-F "video=@$V"
  -F "title=$TT" -F "tiktok_title=$TT" -F "youtube_title=$YT" -F "youtube_description=$DESC"
  -F categoryId=1 -F defaultLanguage=fr -F defaultAudioLanguage=fr-FR -F privacyStatus=public
  -F selfDeclaredMadeForKids=false -F containsSyntheticMedia=true -F is_ai_generated=true -F is_aigc=true
  -F "cover_timestamp=${COVER_TS:-1500}" -F async_upload=true -F "request_id=$RID")
[ -n "$COUV" ] && args+=(-F "thumbnail=@$COUV")
[ -n "$PLAYLIST" ] && args+=(-F "youtube_playlist_id=$PLAYLIST")
[ "$QUAND" != "now" ] && args+=(-F "scheduled_date=$QUAND" -F timezone=Europe/Paris)
curl -sS -X POST https://api.upload-post.com/api/upload -H "Authorization: Apikey $UPLOAD_POST_KEY" -H "Idempotency-Key: $RID" "${args[@]}" > "envoi-$ID.json"
echo "$RID" > "envoi-$ID.rid"; cat "envoi-$ID.json"; echo
