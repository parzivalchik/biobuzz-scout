import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Field, PickField } from '../game';
import { L, t } from '../i18n';
import { buzz } from '../lib/share';
import type { Station } from '../lib/types';

/** (?) button; tapping it shows the one-line help text right under the label. */
function FieldHead({ f, open, setOpen }: { f: Field; open: boolean; setOpen: (o: boolean) => void }) {
  return (
    <div class="field-head">
      <span class="field-label">{L(f.label)}</span>
      <button
        type="button"
        class={'help' + (open ? ' on' : '')}
        aria-label="Help"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        ?
      </button>
    </div>
  );
}
const HelpText = ({ f }: { f: Field }) => <div class="help-text">{L(f.help)}</div>;

export function Counter({ f, value, onChange }: { f: Field; value: number; onChange: (v: number) => void }) {
  const [help, setHelp] = useState(false);
  return (
    <div class="field counter">
      {help && <HelpText f={f} />}
      <FieldHead f={f} open={help} setOpen={setHelp} />
      <div class="count" aria-live="polite">
        {value}
      </div>
      <button
        type="button"
        class="minus"
        aria-label={`${L(f.label)} minus one`}
        disabled={value <= 0}
        onClick={() => {
          buzz(8);
          onChange(Math.max(0, value - 1));
        }}
      >
        −
      </button>
      <button
          type="button"
          class="plus"
          aria-label={`${L(f.label)} plus one`}
          onClick={() => {
            buzz();
            onChange(value + 1);
          }}
        >
          +
        </button>
    </div>
  );
}

export function YesNo({ f, value, onChange }: { f: Field; value: boolean; onChange: (v: boolean) => void }) {
  const [help, setHelp] = useState(false);
  return (
    <div class="field">
      <FieldHead f={f} open={help} setOpen={setHelp} />
      {help && <HelpText f={f} />}
      <div class="tiles two">
        <button type="button" class={'tile' + (value ? ' on yes' : '')} aria-pressed={value} onClick={() => (buzz(), onChange(true))}>
          {t('yes')}
        </button>
        <button type="button" class={'tile' + (!value ? ' on no' : '')} aria-pressed={!value} onClick={() => (buzz(), onChange(false))}>
          {t('no')}
        </button>
      </div>
    </div>
  );
}

export function Pick({ f, value, onChange }: { f: PickField; value: string; onChange: (v: string) => void }) {
  const [help, setHelp] = useState(false);
  return (
    <div class="field">
      <FieldHead f={f} open={help} setOpen={setHelp} />
      {help && <HelpText f={f} />}
      <div class="tiles">
        {f.options.map((o) => (
          <button
            type="button"
            key={o.id}
            class={'tile' + (value === o.id ? ' on' : '')}
            aria-pressed={value === o.id}
            onClick={() => (buzz(), onChange(o.id))}
          >
            {L(o.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StationBadge({ s }: { s: Station }) {
  return <span class={'badge ' + (s[0] === 'R' ? 'red' : 'blue')}>{t(s)}</span>;
}

export function Screen({ children, class: cls }: { children: ComponentChildren; class?: string }) {
  return <main class={'screen ' + (cls ?? '')}>{children}</main>;
}

export function TopBar({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <header class="topbar">
      {onBack ? (
        <button type="button" class="link" onClick={onBack}>
          ‹ {t('back')}
        </button>
      ) : (
        <span />
      )}
      <h1>{title}</h1>
      <span />
    </header>
  );
}
