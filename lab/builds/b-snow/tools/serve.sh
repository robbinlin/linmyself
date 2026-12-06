#!/bin/sh
cd /home/user/lab/builds/b-snow/site && (curl -s -o /dev/null http://127.0.0.1:8802/ || nohup python3 -m http.server 8802 >/dev/null 2>&1 &)
sleep 0.6
