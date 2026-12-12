#!/bin/bash
mkdir -p reports
FILENAME="reports/result_report_$(date +%Y-%m-%d).pdf"
google-chrome --headless --disable-gpu --print-to-pdf="$FILENAME" "index.html"
echo "PDF saved to $FILENAME"
