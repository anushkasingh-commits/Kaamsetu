#!/bin/bash
# Quick check of the main backend routes. Run it while the server is running:
#   bash test.sh
# Optional: use a different port with  PORT=5000 bash test.sh
# Steps 6 and 7 need your AI key in .env (LLM_API_KEY).

PORT=${PORT:-5001}
BASE="http://localhost:$PORT"
EMAIL="test$(date +%s)@test.com"

echo "1. Health check"
curl -s $BASE/api/health
echo; echo

echo "2. Register"
curl -s -X POST $BASE/api/auth/register -H "Content-Type: application/json" \
  -d "{\"name\":\"Test\",\"email\":\"$EMAIL\",\"password\":\"123456\"}"
echo; echo

echo "3. Login with wrong password (should fail)"
curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"wrong\"}"
echo; echo

echo "4. Login (correct)"
LOGIN=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"123456\"}")
echo $LOGIN
TOKEN=$(echo $LOGIN | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).token||''))")
echo; echo

echo "5. Create job"
JOB=$(curl -s -X POST $BASE/api/jobs -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Store Executive","city":"Delhi","pay":"15000-20000","requirements":"Polite, honest, can handle customers","language":"Hinglish"}')
echo $JOB
JOBID=$(echo $JOB | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d)._id||''))")
echo; echo

echo "6. Ask the AI to write interview questions"
curl -s -X POST $BASE/api/jobs/$JOBID/generate-questions -H "Authorization: Bearer $TOKEN"
echo; echo

echo "7. What a candidate sees on the apply link"
curl -s $BASE/api/apply/$JOBID
echo; echo

echo "8. List jobs without a token (should be blocked)"
curl -s $BASE/api/jobs
echo
