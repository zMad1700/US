import React, { useEffect, useState } from 'react';
import { CalendarHeart, Heart, Pencil, RotateCcw, Sparkles } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ClickablePhoto, ImageUploadField } from './ArchiveEditorUI';
import PhotoModal from './PhotoModal';
import './CountdownClock.css';

function getTimeParts(msDiff) {
  const safe = Math.max(0, msDiff);
  const totalSeconds = Math.floor(safe / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

/**
 * Formats an ISO/local date string to YYYY-MM-DD in local time
 * (fixes UTC timezone off-by-one shifts).
 */
function toLocalDateInput(dateStr) {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 10);
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getEffectiveTargetMs(targetIso, autoRepeat, nowMs) {
  const base = new Date(targetIso);
  if (Number.isNaN(base.getTime())) return nowMs;
  if (!autoRepeat) return base.getTime();

  const nowDate = new Date(nowMs);
  const isTodaySameMonthDay =
    nowDate.getMonth() === base.getMonth() && nowDate.getDate() === base.getDate();
  if (isTodaySameMonthDay) return nowMs;

  const candidate = new Date(
    nowDate.getFullYear(),
    base.getMonth(),
    base.getDate(),
    0,
    0,
    0
  );
  if (candidate.getTime() < nowMs) {
    candidate.setFullYear(candidate.getFullYear() + 1);
  }
  return candidate.getTime();
}

export default function CountdownClock() {
  const { rawState, archive, updateArchive, isNightMode } = useArchive();
  const {
    relationshipStartDate,
    nextAnniversaryDate,
    anniversaryLabel,
    anniversaryAutoRepeat,
    anniversaryPhotoResolved,
  } = archive.config;

  const [now, setNow] = useState(() => Date.now());
  const [showSettings, setShowSettings] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const startMs = new Date(relationshipStartDate).getTime();
  const targetMs = getEffectiveTargetMs(nextAnniversaryDate, anniversaryAutoRepeat, now);

  const remaining = getTimeParts(targetMs - now);
  const together = getTimeParts(now - startMs);
  const isCelebrationDay = targetMs <= now;

  const patchConfig = (fields) => {
    updateArchive((prev) => ({
      ...prev,
      config: { ...prev.config, ...fields },
    }));
  };

  const handleReset = () => {
    patchConfig({
      relationshipStartDate: '2024-06-15T00:00:00',
      nextAnniversaryDate: '2027-06-15T00:00:00',
      anniversaryLabel: isNightMode ? 'Midnight Milestone' : 'Our Anniversary',
      anniversaryAutoRepeat: true,
      anniversaryPhoto: '',
    });
  };

  return (
    <div className="countdown-stage">
      <div className="velvet-card velvet-card-gold countdown-hero-card">
        <div className="countdown-glowing-heart" aria-hidden="true">
          <Heart size={34} fill="currentColor" />
        </div>

        {anniversaryPhotoResolved ? (
          <ClickablePhoto
            className="countdown-couple-frame"
            src={anniversaryPhotoResolved}
            alt={anniversaryLabel}
            onPreview={() => setPreviewOpen(true)}
            onPhotoSelectToken={(token) => patchConfig({ anniversaryPhoto: token })}
            plusTitle="Change anniversary photo from gallery"
          />
        ) : (
          <div className="countdown-hourglass-wrap" aria-hidden="true">
            <svg viewBox="0 0 120 170" className="hourglass-svg">
              <defs>
                <linearGradient id="sandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f5ceda" />
                  <stop offset="100%" stopColor="#c9a46a" />
                </linearGradient>
              </defs>
              <rect x="20" y="10" width="80" height="8" rx="4" fill="#c9a46a" />
              <rect x="20" y="152" width="80" height="8" rx="4" fill="#c9a46a" />
              <path
                d="M30,18 L90,18 C90,56 64,76 60,85 C64,94 90,114 90,152 L30,152 C30,114 56,94 60,85 C56,76 30,56 30,18 Z"
                fill="rgba(233, 166, 187, 0.08)"
                stroke="#e9a6bb"
                strokeWidth="2.2"
              />
              <path d="M40,46 L80,46 C77,64 64,75 60,80 C56,75 43,64 40,46 Z" fill="url(#sandGrad)" opacity="0.8" />
              <path d="M36,148 L84,148 C82,132 68,125 60,122 C52,125 38,132 36,148 Z" fill="url(#sandGrad)" opacity="0.92" />
              <line
                x1="60"
                y1="82"
                x2="60"
                y2="132"
                stroke="#f5ceda"
                strokeWidth="2"
                strokeDasharray="3 4"
                className="hourglass-sand-stream"
              />
            </svg>
          </div>
        )}

        <p className="eyebrow-label">
          <CalendarHeart size={15} /> {anniversaryLabel}
        </p>

        {isCelebrationDay ? (
          <div className="celebration-banner">
            <Sparkles size={22} />
            <h2 className="font-script">Happy Anniversary, My Love!</h2>
          </div>
        ) : (
          <div className="countdown-tiles">
            {[
              { label: 'Days', value: remaining.days },
              { label: 'Hours', value: String(remaining.hours).padStart(2, '0') },
              { label: 'Minutes', value: String(remaining.minutes).padStart(2, '0') },
              { label: 'Seconds', value: String(remaining.seconds).padStart(2, '0') },
            ].map((tile) => (
              <div key={tile.label} className="countdown-tile">
                <span className="countdown-num font-display">{tile.value}</span>
                <span className="countdown-unit">{tile.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="together-strip">
          <p className="together-label">How long we have been together:</p>
          <p className="font-hand together-value">
            {together.days} days, {together.hours} hours, {together.minutes} minutes & counting ♥
          </p>
        </div>

        <div className="countdown-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setShowSettings((prev) => !prev)}
          >
            <Pencil size={14} />
            {showSettings ? 'Hide Settings' : 'Customize Dates & Photo'}
          </button>
        </div>

        {showSettings && (
          <div className="countdown-config-panel">
            <label className="config-field config-field--wide">
              <span>Milestone Title</span>
              <input
                type="text"
                value={anniversaryLabel}
                onChange={(e) => patchConfig({ anniversaryLabel: e.target.value })}
                placeholder="Our Anniversary"
              />
            </label>

            <label className="config-field">
              <span>Relationship Start Date</span>
              <input
                type="date"
                value={toLocalDateInput(relationshipStartDate)}
                onChange={(e) =>
                  e.target.value &&
                  patchConfig({ relationshipStartDate: `${e.target.value}T00:00:00` })
                }
              />
            </label>

            <label className="config-field">
              <span>Anniversary Date</span>
              <input
                type="date"
                value={toLocalDateInput(nextAnniversaryDate)}
                onChange={(e) =>
                  e.target.value &&
                  patchConfig({ nextAnniversaryDate: `${e.target.value}T00:00:00` })
                }
              />
            </label>

            <label className="config-checkbox">
              <input
                type="checkbox"
                checked={Boolean(anniversaryAutoRepeat)}
                onChange={(e) => patchConfig({ anniversaryAutoRepeat: e.target.checked })}
              />
              <span>Auto-repeat every year</span>
            </label>

            <div className="config-photo-slot">
              <ImageUploadField
                label="Anniversary Photo (Replaces Hourglass)"
                previewSrc={anniversaryPhotoResolved}
                allowRemove
                onSelectToken={(token) => patchConfig({ anniversaryPhoto: token })}
                onClear={() => patchConfig({ anniversaryPhoto: '' })}
              />
            </div>

            {rawState.config.anniversaryPhoto && (
              <span className="config-saved-hint">Saved automatically on your device ♥</span>
            )}

            <button type="button" className="btn-ghost" onClick={handleReset}>
              <RotateCcw size={15} /> Reset Defaults
            </button>
          </div>
        )}
      </div>

      <PhotoModal
        item={
          previewOpen && anniversaryPhotoResolved
            ? {
                src: anniversaryPhotoResolved,
                category: 'Our Anniversary',
                date: toLocalDateInput(relationshipStartDate),
                title: anniversaryLabel,
                description: `${together.days} days, ${together.hours} hours, ${together.minutes} minutes & counting together ♥`,
              }
            : null
        }
        onClose={() => setPreviewOpen(false)}
        onPhotoSelectToken={(token) => patchConfig({ anniversaryPhoto: token })}
        onEditDetails={() => {
          setPreviewOpen(false);
          setShowSettings(true);
        }}
      />
    </div>
  );
}
