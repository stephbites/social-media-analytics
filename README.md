# Social Media Analytics

Automated system for visualizing social media post thumbnails in Looker Studio dashboards. Covers TikTok, Instagram, Facebook Videos, and Facebook Images.

## The Problem

Looker Studio cannot render images directly from social media URLs — the links expire or are blocked by platform restrictions. This makes it impossible to show post thumbnails alongside performance metrics in a dashboard.

## The Solution

A set of Google Apps Scripts that:
1. Read post thumbnail URLs from a Google Sheet
2. Download each image using `UrlFetchApp`
3. Store the image in Google Drive with public view access
4. Write a stable Drive direct-view URL back to the Sheet
5. Looker Studio reads that URL and renders the thumbnail inline

```
Social Media URLs (Google Sheet)
          │
          ▼
   Apps Script          ← downloads & stores images
          │
          ▼
   Google Drive         ← stable public image hosting
          │
          ▼
   Google Sheet         ← updated with Drive URLs
          │
          ▼
 Looker Studio Dashboard ← renders thumbnails from Drive URLs
```

## Scripts

| File | Platform | Source column | Destination column |
|---|---|---|---|
| `tiktok.gs` | TikTok | D | L |
| `instagram.gs` | Instagram | C | P |
| `facebook_videos.gs` | Facebook Videos | D | F |
| `facebook_images.gs` | Facebook Images | D | O |

## Key Technical Details

**Why Google Drive instead of linking directly?**
Social media platforms block external image requests from tools like Looker. Drive URLs with `?export=view` are stable, public, and render correctly as `<img>` tags.

**Incremental processing**
Instagram, Facebook Videos, and Facebook Images scripts check if a Drive link already exists before processing (`if (yaExiste) continue`). This avoids re-downloading images on every run and prevents duplicate files in Drive.

**Error handling**
Each row is processed independently — a failed download writes `"ERROR"` to the cell and logs the exception, without stopping the rest of the batch.

## Setup

1. Open your Google Sheet
2. Go to **Extensions → Apps Script**
3. Create a new script file for each platform
4. Paste the corresponding `.gs` code
5. Update `carpetaNombre` and column references to match your Sheet structure
6. Run the function manually or set a time-based trigger for automatic execution

## Dashboard

Screenshots of the Looker Studio dashboard will be added here.
