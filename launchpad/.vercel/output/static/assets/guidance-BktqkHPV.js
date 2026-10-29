import { n as e, t } from "./key-CZHAv6UG.js";
import { i as n, n as r, r as i, t as a } from "./terminal-CLEppVPx.js";
import { n as o, t as s } from "./shield-DykDQF1-.js";
import {
  a as c,
  c as l,
  d as u,
  h as d,
  l as f,
  m as p,
  o as m,
  u as h,
} from "./index-B81mMJJ0.js";
var g = d(p()),
  _ = f(),
  v = `C:/Users/gowri/Videos/QEVRA/launchpad/src/routes/guidance.tsx?tsr-split=component`,
  y = [
    { id: `quickstart`, title: `Quickstart & Setup`, icon: r },
    { id: `hardware-hooks`, title: `Hardware & Win32 Hooks`, icon: i },
    { id: `zero-backspace`, title: `Zero-Backspace Philosophy`, icon: a },
    { id: `licensing`, title: `Licensing & Desktop Gate`, icon: t },
    { id: `privacy`, title: `Privacy Sandbox & Inference`, icon: s },
    { id: `troubleshooting`, title: `Troubleshooting & Diagnostics`, icon: e },
  ];
function b() {
  let [d, f] = (0, g.useState)(`quickstart`),
    [p, b] = (0, g.useState)(!1),
    [x, S] = (0, g.useState)(``),
    [C, w] = (0, g.useState)(null),
    [T, E] = (0, g.useState)(!1),
    { user: D, verifyLicense: O } = l();
  (0, g.useEffect)(() => {
    let e = new URLSearchParams(window.location.search);
    if (e.get(`verified`) === `true`) {
      h.success(`Account & License Verified!`, {
        description: `Your VESPER software license is active. You can now use the desktop application.`,
      });
      let t = e.get(`license`);
      t && S(t);
    }
  }, []);
  let k = async () => {
      let e = x.trim() || D?.licenseKey || ``;
      if (!e) {
        h.error(`Please enter a VESPER license key to verify.`);
        return;
      }
      (E(!0), w(null));
      try {
        let t = await O(e);
        (w(t),
          t.valid
            ? h.success(`License Active [${t.tier?.toUpperCase()}]`, {
                description: `Authorized for unlimited native desktop client sessions.`,
              })
            : h.error(t.error || `License verification failed.`));
      } catch {
        h.error(`Error connecting to license verification service.`);
      } finally {
        E(!1);
      }
    },
    A = (e) => {
      (navigator.clipboard.writeText(e), h.success(`Copied to clipboard`));
    };
  return (0, _.jsxDEV)(
    `div`,
    {
      className: `min-h-screen bg-obsidian text-stark pt-24 pb-20 px-4 sm:px-6`,
      children: (0, _.jsxDEV)(
        `div`,
        {
          className: `mx-auto max-w-7xl`,
          children: [
            (0, _.jsxDEV)(
              `div`,
              {
                className: `mb-10`,
                children: [
                  (0, _.jsxDEV)(
                    `div`,
                    {
                      className: `flex items-center gap-2 font-mono text-xs text-titanium-silver mb-3`,
                      children: [
                        (0, _.jsxDEV)(
                          u,
                          {
                            to: `/`,
                            className: `hover:text-emerald transition-colors`,
                            children: `VESPER`,
                          },
                          void 0,
                          !1,
                          { fileName: v, lineNumber: 88, columnNumber: 13 },
                          this,
                        ),
                        (0, _.jsxDEV)(
                          `span`,
                          { children: `/` },
                          void 0,
                          !1,
                          { fileName: v, lineNumber: 91, columnNumber: 13 },
                          this,
                        ),
                        (0, _.jsxDEV)(
                          `span`,
                          { className: `text-emerald`, children: `Guidance & Documentation` },
                          void 0,
                          !1,
                          { fileName: v, lineNumber: 92, columnNumber: 13 },
                          this,
                        ),
                      ],
                    },
                    void 0,
                    !0,
                    { fileName: v, lineNumber: 87, columnNumber: 11 },
                    this,
                  ),
                  (0, _.jsxDEV)(
                    `div`,
                    {
                      className: `flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-titanium-border pb-8`,
                      children: [
                        (0, _.jsxDEV)(
                          `div`,
                          {
                            children: [
                              (0, _.jsxDEV)(
                                `h1`,
                                {
                                  className: `text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3`,
                                  children: `VESPER Guidance & Operational Manual`,
                                },
                                void 0,
                                !1,
                                { fileName: v, lineNumber: 97, columnNumber: 15 },
                                this,
                              ),
                              (0, _.jsxDEV)(
                                `p`,
                                {
                                  className: `text-base text-titanium-silver max-w-3xl leading-relaxed`,
                                  children: `The technical manual for configuring VESPER's local-first speech pipeline, low-level Win32 event hooks, ambient context MCP protocol, and subscription license verification.`,
                                },
                                void 0,
                                !1,
                                { fileName: v, lineNumber: 100, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: v, lineNumber: 96, columnNumber: 13 },
                          this,
                        ),
                        (0, _.jsxDEV)(
                          `div`,
                          {
                            className: `flex items-center gap-3 shrink-0`,
                            children: [
                              (0, _.jsxDEV)(
                                u,
                                {
                                  to: `/`,
                                  className: `rounded-lg border border-titanium-border bg-titanium px-4 py-2 text-xs font-semibold text-titanium-silver hover:text-white hover:border-titanium-silver/40 transition-all`,
                                  children: `Launchpad Home`,
                                },
                                void 0,
                                !1,
                                { fileName: v, lineNumber: 107, columnNumber: 15 },
                                this,
                              ),
                              (0, _.jsxDEV)(
                                `a`,
                                {
                                  href: `/#download`,
                                  className: `flex items-center gap-2 rounded-lg bg-emerald px-4 py-2 text-xs font-bold text-obsidian shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-emerald-400 transition-all`,
                                  children: [
                                    (0, _.jsxDEV)(
                                      `span`,
                                      { children: `Download Desktop Client` },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 111, columnNumber: 17 },
                                      this,
                                    ),
                                    (0, _.jsxDEV)(
                                      m,
                                      { className: `h-3.5 w-3.5` },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 112, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 110, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: v, lineNumber: 106, columnNumber: 13 },
                          this,
                        ),
                      ],
                    },
                    void 0,
                    !0,
                    { fileName: v, lineNumber: 95, columnNumber: 11 },
                    this,
                  ),
                ],
              },
              void 0,
              !0,
              { fileName: v, lineNumber: 86, columnNumber: 9 },
              this,
            ),
            (0, _.jsxDEV)(
              `div`,
              {
                className: `grid grid-cols-1 lg:grid-cols-4 gap-8`,
                children: [
                  (0, _.jsxDEV)(
                    `aside`,
                    {
                      className: `lg:col-span-1`,
                      children: (0, _.jsxDEV)(
                        `div`,
                        {
                          className: `sticky top-24 rounded-2xl border border-titanium-border bg-titanium/60 p-3 backdrop-blur-md`,
                          children: [
                            (0, _.jsxDEV)(
                              `div`,
                              {
                                className: `px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-titanium-silver/70 font-semibold`,
                                children: `Documentation Index`,
                              },
                              void 0,
                              !1,
                              { fileName: v, lineNumber: 123, columnNumber: 15 },
                              this,
                            ),
                            (0, _.jsxDEV)(
                              `nav`,
                              {
                                className: `flex flex-col gap-1 mt-1`,
                                children: y.map((e) => {
                                  let t = e.icon,
                                    n = d === e.id;
                                  return (0, _.jsxDEV)(
                                    `button`,
                                    {
                                      type: `button`,
                                      onClick: () => f(e.id),
                                      className: `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium text-left transition-all ${n ? `bg-emerald/15 text-emerald font-semibold border border-emerald/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]` : `text-titanium-silver hover:bg-titanium-elevated hover:text-white`}`,
                                      children: [
                                        (0, _.jsxDEV)(
                                          t,
                                          {
                                            className: `h-4 w-4 shrink-0 ${n ? `text-emerald` : `text-titanium-silver`}`,
                                          },
                                          void 0,
                                          !1,
                                          { fileName: v, lineNumber: 131, columnNumber: 23 },
                                          this,
                                        ),
                                        (0, _.jsxDEV)(
                                          `span`,
                                          { children: e.title },
                                          void 0,
                                          !1,
                                          { fileName: v, lineNumber: 132, columnNumber: 23 },
                                          this,
                                        ),
                                      ],
                                    },
                                    e.id,
                                    !0,
                                    { fileName: v, lineNumber: 130, columnNumber: 24 },
                                    this,
                                  );
                                }),
                              },
                              void 0,
                              !1,
                              { fileName: v, lineNumber: 126, columnNumber: 15 },
                              this,
                            ),
                            D &&
                              (void 0)(
                                `div`,
                                {
                                  className: `mt-6 pt-4 border-t border-titanium-border/60 px-2`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `font-mono text-[10px] uppercase text-titanium-silver/70 mb-1`,
                                        children: `Your Active License`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 139, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center justify-between rounded-lg border border-titanium-border bg-obsidian px-2.5 py-1.5`,
                                        children: [
                                          (void 0)(
                                            `span`,
                                            {
                                              className: `font-mono text-xs font-bold text-emerald truncate`,
                                              children: D.licenseKey || `VESPER-PRO-ACTIVE`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 143, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `button`,
                                            {
                                              type: `button`,
                                              onClick: () => A(D.licenseKey || `VESPER-PRO-ACTIVE`),
                                              className: `text-titanium-silver hover:text-white ml-1 shrink-0`,
                                              title: `Copy Key`,
                                              children: (void 0)(
                                                o,
                                                { className: `h-3.5 w-3.5` },
                                                void 0,
                                                !1,
                                                { fileName: v, lineNumber: 147, columnNumber: 23 },
                                                this,
                                              ),
                                            },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 146, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 142, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `mt-1.5 flex items-center justify-between text-[10px] text-titanium-silver`,
                                        children: [
                                          (void 0)(
                                            `span`,
                                            {
                                              children: [`Tier: `, D.tier?.toUpperCase() || `PRO`],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 151, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            {
                                              className: `text-emerald font-medium`,
                                              children: `● Verified`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 152, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 150, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 138, columnNumber: 24 },
                                this,
                              ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: v, lineNumber: 122, columnNumber: 13 },
                        this,
                      ),
                    },
                    void 0,
                    !1,
                    { fileName: v, lineNumber: 121, columnNumber: 11 },
                    this,
                  ),
                  (0, _.jsxDEV)(
                    `main`,
                    {
                      className: `lg:col-span-3 space-y-12`,
                      children: [
                        d === `quickstart` &&
                          (void 0)(
                            `div`,
                            {
                              className: `space-y-6`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `rounded-2xl border border-titanium-border bg-titanium/50 p-6 sm:p-8`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-3 text-emerald mb-2 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            r,
                                            { className: `h-4 w-4` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 164, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `01 // ONBOARDING` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 165, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 163, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h2`,
                                      {
                                        className: `text-2xl font-bold text-white mb-4`,
                                        children: `Quickstart & Initial Setup`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 167, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `text-sm text-titanium-silver leading-relaxed mb-6`,
                                        children: `VESPER runs as a local-first Windows service with a lightweight system tray companion. It binds directly to your global keyboard and audio input drivers to enable zero-latency voice dictation across all active software.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 168, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `grid grid-cols-1 md:grid-cols-3 gap-4 mb-8`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald mb-1 font-bold`,
                                                    children: `1. Install`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 176,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-xs text-white font-medium mb-1`,
                                                    children: `Download Native Package`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 177,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-[11px] text-titanium-silver`,
                                                    children: `Grab the Windows 64-bit installer (.exe) or portable build. Run the installer to register low-level hooks.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 178,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 175, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald mb-1 font-bold`,
                                                    children: `2. Activate`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 184,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-xs text-white font-medium mb-1`,
                                                    children: `Enter License Key`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 185,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-[11px] text-titanium-silver`,
                                                    children: `Paste your verified VESPER License Key generated upon account registration into the desktop setup prompt.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 186,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 183, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald mb-1 font-bold`,
                                                    children: `3. Speak`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 192,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-xs text-white font-medium mb-1`,
                                                    children: `Hold F8 to Talk`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 193,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-[11px] text-titanium-silver`,
                                                    children: `Hold F8 anywhere in Windows. Speak naturally. Release F8 to paste polished text instantly at your cursor.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 194,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 191, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 174, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h3`,
                                      {
                                        className: `text-base font-bold text-white mb-3`,
                                        children: `System Prerequisites`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 200, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `ul`,
                                      {
                                        className: `space-y-2 text-xs text-titanium-silver font-mono`,
                                        children: [
                                          (void 0)(
                                            `li`,
                                            {
                                              className: `flex items-center gap-2`,
                                              children: [
                                                (void 0)(
                                                  n,
                                                  { className: `h-3.5 w-3.5 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 203,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    children: `Windows 10 (Build 19041+) or Windows 11 (64-bit architecture)`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 204,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 202, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `li`,
                                            {
                                              className: `flex items-center gap-2`,
                                              children: [
                                                (void 0)(
                                                  n,
                                                  { className: `h-3.5 w-3.5 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 207,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    children: `DirectML / AVX2 capable processor for offline ONNX neural fallback`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 208,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 206, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `li`,
                                            {
                                              className: `flex items-center gap-2`,
                                              children: [
                                                (void 0)(
                                                  n,
                                                  { className: `h-3.5 w-3.5 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 211,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    children: `Active microphone input with standard 16kHz or 48kHz sampling support`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 212,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 210, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `li`,
                                            {
                                              className: `flex items-center gap-2`,
                                              children: [
                                                (void 0)(
                                                  n,
                                                  { className: `h-3.5 w-3.5 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 215,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    children: `Administrative privileges required only for first-time low-level hook registration`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 216,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 214, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 201, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 162, columnNumber: 17 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: v, lineNumber: 161, columnNumber: 48 },
                            this,
                          ),
                        d === `hardware-hooks` &&
                          (void 0)(
                            `div`,
                            {
                              className: `space-y-6`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `rounded-2xl border border-titanium-border bg-titanium/50 p-6 sm:p-8`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-3 text-emerald mb-2 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            i,
                                            { className: `h-4 w-4` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 226, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `02 // ARCHITECTURE` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 227, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 225, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h2`,
                                      {
                                        className: `text-2xl font-bold text-white mb-4`,
                                        children: `Hardware & Win32 Hooks Deep-Dive`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 229, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `text-sm text-titanium-silver leading-relaxed mb-6`,
                                        children: `Unlike web-based or Electron overlay tools that take window focus, VESPER uses direct Windows OS subsystems to maintain completely transparent execution.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 230, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `space-y-4`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `flex items-center justify-between mb-2`,
                                                    children: [
                                                      (void 0)(
                                                        `span`,
                                                        {
                                                          className: `font-mono text-xs text-emerald font-bold`,
                                                          children: `WH_KEYBOARD_LL Interception`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 238,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `span`,
                                                        {
                                                          className: `font-mono text-[10px] text-titanium-silver`,
                                                          children: `Sub-0.5ms Polling`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 239,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    ],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 237,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `VESPER registers a low-level keyboard hook callback via the Win32 API. Key presses (such as F8 or configured modifiers) are intercepted before reaching standard message loops, eliminating any delay or interference with foreground applications.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 241,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 236, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `flex items-center justify-between mb-2`,
                                                    children: [
                                                      (void 0)(
                                                        `span`,
                                                        {
                                                          className: `font-mono text-xs text-emerald font-bold`,
                                                          children: `Raw 16kHz Audio Ring Buffer`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 250,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `span`,
                                                        {
                                                          className: `font-mono text-[10px] text-titanium-silver`,
                                                          children: `Volatile RAM Storage`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 251,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    ],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 249,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `Microphone capture operates on a dedicated background audio thread. As soon as the trigger key is depressed, the driver records 16-bit PCM chunks into an in-memory ring buffer. No temporary audio files are ever written to disk.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 253,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 248, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `flex items-center justify-between mb-2`,
                                                    children: [
                                                      (void 0)(
                                                        `span`,
                                                        {
                                                          className: `font-mono text-xs text-emerald font-bold`,
                                                          children: `Zero-Focus Window Text Injection`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 262,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `span`,
                                                        {
                                                          className: `font-mono text-[10px] text-titanium-silver`,
                                                          children: `SendInput API`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 263,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    ],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 261,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `When speech finishes, transcribed text is emitted into the exact focused control using native keystroke events. You can dictate into VS Code, Cursor Composer, Windows Terminal, Slack, or any custom desktop application without the focus stealing or window switching of traditional assistants.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 265,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 260, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 235, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 224, columnNumber: 17 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: v, lineNumber: 223, columnNumber: 52 },
                            this,
                          ),
                        d === `zero-backspace` &&
                          (void 0)(
                            `div`,
                            {
                              className: `space-y-6`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `rounded-2xl border border-titanium-border bg-titanium/50 p-6 sm:p-8`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-3 text-emerald mb-2 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            a,
                                            { className: `h-4 w-4` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 279, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `03 // SPEECH PHILOSOPHY` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 280, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 278, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h2`,
                                      {
                                        className: `text-2xl font-bold text-white mb-4`,
                                        children: `The Zero-Backspace Rule`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 282, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `text-sm text-titanium-silver leading-relaxed mb-6`,
                                        children: `Real-time dictation engines typically stream partial tokens into the active cursor, causing rapid backspacing, cursor jumping, and disruption of code indentations. VESPER eliminates this entirely.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 283, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-emerald/30 bg-emerald/5 p-5 mb-6`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `font-mono text-xs text-emerald font-bold mb-2`,
                                              children: `CORE PRINCIPLE: ATOMIC SYNTHESIS`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 289, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `p`,
                                            {
                                              className: `text-xs text-titanium-silver leading-relaxed`,
                                              children: `VESPER holds transcription until speech finishes. The neural engine cleans hesitation fillers, formats code symbols and punctuation, and injects the final string as an atomic keystroke sequence. The cursor moves once, exactly where it belongs. Zero backspaces. Zero cursor jitter.`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 290, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 288, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h3`,
                                      {
                                        className: `text-base font-bold text-white mb-3`,
                                        children: `Spoken Formatting Shortcuts`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 297, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `overflow-x-auto rounded-xl border border-titanium-border`,
                                        children: (void 0)(
                                          `table`,
                                          {
                                            className: `w-full text-left text-xs font-mono`,
                                            children: [
                                              (void 0)(
                                                `thead`,
                                                {
                                                  className: `border-b border-titanium-border bg-titanium-elevated text-titanium-silver`,
                                                  children: (void 0)(
                                                    `tr`,
                                                    {
                                                      children: [
                                                        (void 0)(
                                                          `th`,
                                                          { className: `p-3`, children: `You Say` },
                                                          void 0,
                                                          !1,
                                                          {
                                                            fileName: v,
                                                            lineNumber: 302,
                                                            columnNumber: 27,
                                                          },
                                                          this,
                                                        ),
                                                        (void 0)(
                                                          `th`,
                                                          {
                                                            className: `p-3`,
                                                            children: `VESPER Injects`,
                                                          },
                                                          void 0,
                                                          !1,
                                                          {
                                                            fileName: v,
                                                            lineNumber: 303,
                                                            columnNumber: 27,
                                                          },
                                                          this,
                                                        ),
                                                        (void 0)(
                                                          `th`,
                                                          {
                                                            className: `p-3`,
                                                            children: `Behavior`,
                                                          },
                                                          void 0,
                                                          !1,
                                                          {
                                                            fileName: v,
                                                            lineNumber: 304,
                                                            columnNumber: 27,
                                                          },
                                                          this,
                                                        ),
                                                      ],
                                                    },
                                                    void 0,
                                                    !0,
                                                    {
                                                      fileName: v,
                                                      lineNumber: 301,
                                                      columnNumber: 25,
                                                    },
                                                    this,
                                                  ),
                                                },
                                                void 0,
                                                !1,
                                                { fileName: v, lineNumber: 300, columnNumber: 23 },
                                                this,
                                              ),
                                              (void 0)(
                                                `tbody`,
                                                {
                                                  className: `divide-y divide-titanium-border/60 text-titanium-silver`,
                                                  children: [
                                                    (void 0)(
                                                      `tr`,
                                                      {
                                                        children: [
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-white`,
                                                              children: `"new line" or "line break"`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 309,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-emerald font-bold`,
                                                              children: `\\n`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 310,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3`,
                                                              children: `Inserts Enter keystroke`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 311,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: v,
                                                        lineNumber: 308,
                                                        columnNumber: 25,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `tr`,
                                                      {
                                                        children: [
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-white`,
                                                              children: `"function parse user token camel case"`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 314,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-emerald font-bold`,
                                                              children: `parseUserToken`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 315,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3`,
                                                              children: `Converts to code identifier`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 316,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: v,
                                                        lineNumber: 313,
                                                        columnNumber: 25,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `tr`,
                                                      {
                                                        children: [
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-white`,
                                                              children: `"open brace close brace"`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 319,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-emerald font-bold`,
                                                              children: `{}`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 320,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3`,
                                                              children: `Inserts brackets`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 321,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: v,
                                                        lineNumber: 318,
                                                        columnNumber: 25,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `tr`,
                                                      {
                                                        children: [
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-white`,
                                                              children: `"git status dash s"`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 324,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3 text-emerald font-bold`,
                                                              children: `git status -s`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 325,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `p-3`,
                                                              children: `Formats CLI arguments`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: v,
                                                              lineNumber: 326,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: v,
                                                        lineNumber: 323,
                                                        columnNumber: 25,
                                                      },
                                                      this,
                                                    ),
                                                  ],
                                                },
                                                void 0,
                                                !0,
                                                { fileName: v, lineNumber: 307, columnNumber: 23 },
                                                this,
                                              ),
                                            ],
                                          },
                                          void 0,
                                          !0,
                                          { fileName: v, lineNumber: 299, columnNumber: 21 },
                                          this,
                                        ),
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 298, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 277, columnNumber: 17 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: v, lineNumber: 276, columnNumber: 52 },
                            this,
                          ),
                        d === `licensing` &&
                          (void 0)(
                            `div`,
                            {
                              className: `space-y-6`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `rounded-2xl border border-titanium-border bg-titanium/50 p-6 sm:p-8`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-3 text-emerald mb-2 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            t,
                                            { className: `h-4 w-4` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 338, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `04 // SOFTWARE LICENSING` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 339, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 337, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h2`,
                                      {
                                        className: `text-2xl font-bold text-white mb-4`,
                                        children: `Desktop App Subscription & License Verification`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 341, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `text-sm text-titanium-silver leading-relaxed mb-6`,
                                        children: `Similar to professional developer toolchains, VESPER protects its proprietary neural runtime and ambient memory protocol through authenticated software licenses. Users must verify their account to unlock desktop client access.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 342, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-titanium-border bg-titanium-elevated p-5 mb-8`,
                                        children: [
                                          (void 0)(
                                            `h3`,
                                            {
                                              className: `text-sm font-bold text-white mb-2 flex items-center gap-2`,
                                              children: [
                                                (void 0)(
                                                  c,
                                                  { className: `h-4 w-4 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 351,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  { children: `Live License Gate Verification` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 352,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 350, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `p`,
                                            {
                                              className: `text-xs text-titanium-silver mb-4`,
                                              children: `Test your license key against the live MongoDB verification engine (/api/license/verify).`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 354, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `flex flex-col sm:flex-row gap-3`,
                                              children: [
                                                (void 0)(
                                                  `input`,
                                                  {
                                                    type: `text`,
                                                    value: x,
                                                    onChange: (e) => S(e.target.value),
                                                    placeholder:
                                                      D?.licenseKey || `VESPER-XXXX-XXXX-XXXX`,
                                                    className: `flex-1 rounded-lg border border-titanium-border bg-obsidian px-3.5 py-2 font-mono text-xs text-white placeholder:text-titanium-silver/50 focus:border-emerald focus:outline-none`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 359,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `button`,
                                                  {
                                                    type: `button`,
                                                    onClick: k,
                                                    disabled: T,
                                                    className: `rounded-lg bg-emerald px-5 py-2 text-xs font-bold text-obsidian hover:bg-emerald-400 disabled:opacity-50 transition-all shrink-0`,
                                                    children: T ? `Verifying...` : `Validate Key`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 360,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 358, columnNumber: 21 },
                                            this,
                                          ),
                                          C &&
                                            (void 0)(
                                              `div`,
                                              {
                                                className: `mt-4 rounded-lg p-3 text-xs font-mono border ${C.valid ? `border-emerald/40 bg-emerald/10 text-emerald` : `border-red-500/40 bg-red-500/10 text-red-400`}`,
                                                children: [
                                                  (void 0)(
                                                    `div`,
                                                    {
                                                      className: `font-bold mb-1`,
                                                      children: C.valid
                                                        ? `✓ LICENSE VALID & ACTIVE`
                                                        : `✗ VERIFICATION REJECTED`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: v,
                                                      lineNumber: 366,
                                                      columnNumber: 25,
                                                    },
                                                    this,
                                                  ),
                                                  C.valid
                                                    ? (void 0)(
                                                        `div`,
                                                        {
                                                          children: [
                                                            (void 0)(
                                                              `div`,
                                                              { children: [`Key: `, C.licenseKey] },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: v,
                                                                lineNumber: 370,
                                                                columnNumber: 29,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `div`,
                                                              {
                                                                children: [
                                                                  `Tier: `,
                                                                  C.tier?.toUpperCase(),
                                                                ],
                                                              },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: v,
                                                                lineNumber: 371,
                                                                columnNumber: 29,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `div`,
                                                              {
                                                                children: [
                                                                  `Quota: `,
                                                                  C.quota?.totalSeconds,
                                                                  `s total speech capacity`,
                                                                ],
                                                              },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: v,
                                                                lineNumber: 372,
                                                                columnNumber: 29,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `div`,
                                                              {
                                                                children: [
                                                                  `Engine: `,
                                                                  C.engineConfig?.neuralPipeline,
                                                                ],
                                                              },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: v,
                                                                lineNumber: 373,
                                                                columnNumber: 29,
                                                              },
                                                              this,
                                                            ),
                                                          ],
                                                        },
                                                        void 0,
                                                        !0,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 369,
                                                          columnNumber: 48,
                                                        },
                                                        this,
                                                      )
                                                    : (void 0)(
                                                        `div`,
                                                        { children: C.error },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 374,
                                                          columnNumber: 36,
                                                        },
                                                        this,
                                                      ),
                                                ],
                                              },
                                              void 0,
                                              !0,
                                              { fileName: v, lineNumber: 365, columnNumber: 39 },
                                              this,
                                            ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 349, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h3`,
                                      {
                                        className: `text-base font-bold text-white mb-3`,
                                        children: `Subscription Tier Specifications`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 378, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `grid grid-cols-1 md:grid-cols-3 gap-4`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-titanium-silver uppercase mb-1`,
                                                    children: `Free Community`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 381,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-xl font-bold text-white mb-2`,
                                                    children: `$0`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 382,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver mb-3`,
                                                    children: `Ideal for evaluating local Hold-to-Talk and offline ONNX models.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 383,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[11px] font-mono text-titanium-silver space-y-1`,
                                                    children: [
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• 3,600s speech quota` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 387,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• Direct dictation mode` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 388,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• Local model support` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 389,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    ],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 386,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 380, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-emerald/50 bg-emerald/5 p-4 shadow-[0_0_20px_rgba(16,185,129,0.1)]`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald uppercase mb-1 font-bold`,
                                                    children: `Pro Developer`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 394,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-xl font-bold text-white mb-2`,
                                                    children: `$12/mo`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 395,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver mb-3`,
                                                    children: `For engineers, founders, and power writers seeking sub-180ms neural latency.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 396,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[11px] font-mono text-emerald space-y-1`,
                                                    children: [
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• 72,000s speech quota` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 400,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• Sub-180ms Neural Pipeline` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 401,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        {
                                                          children: `• VESPER Ambient Context MCP`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 402,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• Priority model routing` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 403,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    ],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 399,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 393, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-titanium-silver uppercase mb-1`,
                                                    children: `Enterprise`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 408,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-xl font-bold text-white mb-2`,
                                                    children: `Custom`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 409,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver mb-3`,
                                                    children: `Air-gapped on-premise clusters, HIPAA compliance, and seat governance.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 410,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[11px] font-mono text-titanium-silver space-y-1`,
                                                    children: [
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• Unlimited seat capacity` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 414,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        { children: `• Zero-data-retention SLA` },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 415,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                      (void 0)(
                                                        `div`,
                                                        {
                                                          children: `• Dedicated hardware cluster`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: v,
                                                          lineNumber: 416,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    ],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 413,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 407, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 379, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 336, columnNumber: 17 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: v, lineNumber: 335, columnNumber: 47 },
                            this,
                          ),
                        d === `privacy` &&
                          (void 0)(
                            `div`,
                            {
                              className: `space-y-6`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `rounded-2xl border border-titanium-border bg-titanium/50 p-6 sm:p-8`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-3 text-emerald mb-2 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            s,
                                            { className: `h-4 w-4` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 427, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `05 // SECURITY GOVERNANCE` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 428, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 426, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h2`,
                                      {
                                        className: `text-2xl font-bold text-white mb-4`,
                                        children: `Privacy Sandbox & Neural Runtime`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 430, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `text-sm text-titanium-silver leading-relaxed mb-6`,
                                        children: `Developer workstations contain critical keys, SSH credentials, and private intellectual property. VESPER is architected with strict confidentiality boundaries at every tier.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 431, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `space-y-4`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald font-bold mb-1`,
                                                    children: `1. Local Credential Sanitization`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 438,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `Before context is passed to the ambient memory MCP or neural speech models, regex filters automatically detect and redact bearer tokens, API keys, passwords, and sensitive environment strings locally on your CPU.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 441,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 437, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald font-bold mb-1`,
                                                    children: `2. 100% Offline Air-Gapped Fallback`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 449,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `For defense, legal, or medical institutions where outbound internet traffic is forbidden, VESPER includes a DirectML INT8 ONNX offline speech engine that executes entirely on local GPUs or NPUs without sending a single packet over the network.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 452,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 448, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-mono text-xs text-emerald font-bold mb-1`,
                                                    children: `3. Zero Cloud Audio Retention`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 460,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `When using high-speed private cloud inference, audio is streamed over encrypted TLS, transcribed statelessly, and immediately freed from RAM. No audio files or transcripts are ever stored, cached, or used to train third-party models.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 463,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 459, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 436, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 425, columnNumber: 17 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: v, lineNumber: 424, columnNumber: 45 },
                            this,
                          ),
                        d === `troubleshooting` &&
                          (void 0)(
                            `div`,
                            {
                              className: `space-y-6`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `rounded-2xl border border-titanium-border bg-titanium/50 p-6 sm:p-8`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-3 text-emerald mb-2 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            e,
                                            { className: `h-4 w-4` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 477, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `06 // DIAGNOSTICS` },
                                            void 0,
                                            !1,
                                            { fileName: v, lineNumber: 478, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 476, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `h2`,
                                      {
                                        className: `text-2xl font-bold text-white mb-4`,
                                        children: `Troubleshooting & Diagnostic FAQ`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 480, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `text-sm text-titanium-silver leading-relaxed mb-6`,
                                        children: `Resolutions for common Windows hardware, permissions, and network setup questions.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: v, lineNumber: 481, columnNumber: 19 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `space-y-4`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `h4`,
                                                  {
                                                    className: `text-xs font-bold text-white mb-1`,
                                                    children: `Q: Why does F8 not trigger when running terminal or IDE as Administrator?`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 487,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `Windows User Interface Privilege Isolation (UIPI) prevents applications running at standard integrity from injecting keystrokes into elevated Administrator windows. To resolve this, run VESPER as Administrator, or launch both processes under the same privilege level.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 490,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 486, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `h4`,
                                                  {
                                                    className: `text-xs font-bold text-white mb-1`,
                                                    children: `Q: Windows Defender or Antivirus flags the keyboard hook executable. Is it safe?`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 498,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `Low-level keyboard hooks (WH_KEYBOARD_LL) are common triggers for heuristic scanner warnings because malware keyloggers use similar OS hooks. VESPER is code-signed and strictly reads the trigger key without logging background keystrokes. Add VESPER to your Defender whitelist if prompted.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 501,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 497, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `h4`,
                                                  {
                                                    className: `text-xs font-bold text-white mb-1`,
                                                    children: `Q: Microphone audio shows zero volume or transcription times out.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 510,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `Check Windows Settings > Privacy & Security > Microphone. Ensure "Let desktop apps access your microphone" is toggled ON. In VESPER Settings, ensure your primary recording device is selected instead of a virtual audio loopback cable.`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 513,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 509, columnNumber: 21 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                              children: [
                                                (void 0)(
                                                  `h4`,
                                                  {
                                                    className: `text-xs font-bold text-white mb-1`,
                                                    children: `Q: How do I change the default trigger key from F8?`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 521,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `text-xs text-titanium-silver leading-relaxed`,
                                                    children: `Open the VESPER system tray icon > Preferences > Shortcuts. You can assign any single key or combination (e.g., Caps Lock, Right Alt, Ctrl+Shift+Space, or dedicated mouse thumb buttons).`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: v,
                                                    lineNumber: 524,
                                                    columnNumber: 23,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: v, lineNumber: 520, columnNumber: 21 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: v, lineNumber: 485, columnNumber: 19 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: v, lineNumber: 475, columnNumber: 17 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: v, lineNumber: 474, columnNumber: 53 },
                            this,
                          ),
                      ],
                    },
                    void 0,
                    !0,
                    { fileName: v, lineNumber: 159, columnNumber: 11 },
                    this,
                  ),
                ],
              },
              void 0,
              !0,
              { fileName: v, lineNumber: 119, columnNumber: 9 },
              this,
            ),
          ],
        },
        void 0,
        !0,
        { fileName: v, lineNumber: 84, columnNumber: 7 },
        this,
      ),
    },
    void 0,
    !1,
    { fileName: v, lineNumber: 83, columnNumber: 10 },
    this,
  );
}
export { b as component };
