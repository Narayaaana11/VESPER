import {
  a as e,
  c as t,
  d as n,
  i as r,
  l as i,
  n as a,
  o as ee,
  r as o,
  s,
  t as c,
  u as te,
} from "./crm-service-DNWT4HF1.js";
import { n as ne, t as l } from "./key-CZHAv6UG.js";
import { n as re, t as ie } from "./shield-DykDQF1-.js";
import {
  a as ae,
  c as oe,
  d as u,
  h as d,
  i as se,
  l as f,
  m as ce,
  s as p,
  u as m,
} from "./index-B81mMJJ0.js";
var le = p(`arrow-left`, [
    [`path`, { d: `m12 19-7-7 7-7`, key: `1l729n` }],
    [`path`, { d: `M19 12H5`, key: `x3x0zl` }],
  ]),
  ue = p(`award`, [
    [
      `path`,
      {
        d: `m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526`,
        key: `1yiouv`,
      },
    ],
    [`circle`, { cx: `12`, cy: `8`, r: `6`, key: `1vp47v` }],
  ]),
  de = p(`dollar-sign`, [
    [`line`, { x1: `12`, x2: `12`, y1: `2`, y2: `22`, key: `7eqyqh` }],
    [`path`, { d: `M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6`, key: `1b0p4s` }],
  ]),
  fe = p(`plus`, [
    [`path`, { d: `M5 12h14`, key: `1ays0h` }],
    [`path`, { d: `M12 5v14`, key: `s699le` }],
  ]),
  h = p(`refresh-cw`, [
    [`path`, { d: `M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8`, key: `v9h5vc` }],
    [`path`, { d: `M21 3v5h-5`, key: `1q7to0` }],
    [`path`, { d: `M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16`, key: `3uifl3` }],
    [`path`, { d: `M8 16H3v5`, key: `1cv678` }],
  ]),
  pe = p(`server`, [
    [`rect`, { width: `20`, height: `8`, x: `2`, y: `2`, rx: `2`, ry: `2`, key: `ngkwjq` }],
    [`rect`, { width: `20`, height: `8`, x: `2`, y: `14`, rx: `2`, ry: `2`, key: `iecqi9` }],
    [`line`, { x1: `6`, x2: `6.01`, y1: `6`, y2: `6`, key: `16zg32` }],
    [`line`, { x1: `6`, x2: `6.01`, y1: `18`, y2: `18`, key: `nzw8ys` }],
  ]),
  me = p(`trending-up`, [
    [`path`, { d: `M16 7h6v6`, key: `box55l` }],
    [`path`, { d: `m22 7-8.5 8.5-5-5L2 17`, key: `1t1m79` }],
  ]),
  he = p(`user-check`, [
    [`path`, { d: `m16 11 2 2 4-4`, key: `9rsbq5` }],
    [`path`, { d: `M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2`, key: `1yyitq` }],
    [`circle`, { cx: `9`, cy: `7`, r: `4`, key: `nufk8` }],
  ]),
  g = p(`users`, [
    [`path`, { d: `M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2`, key: `1yyitq` }],
    [`path`, { d: `M16 3.128a4 4 0 0 1 0 7.744`, key: `16gr8j` }],
    [`path`, { d: `M22 21v-2a4 4 0 0 0-3-3.87`, key: `kshegd` }],
    [`circle`, { cx: `9`, cy: `7`, r: `4`, key: `nufk8` }],
  ]),
  _ = d(ce()),
  v = f(),
  y = `C:/Users/gowri/Videos/QEVRA/launchpad/src/routes/admin.tsx?tsr-split=component`,
  b = [`New Lead`, `Contacted`, `Qualified`, `Pro Trial`, `Closed Won`, `Enterprise Pilot`, `Lost`];
function ge(e) {
  switch (e) {
    case `Closed Won`:
      return `border-emerald/40 bg-emerald/10 text-emerald`;
    case `Enterprise Pilot`:
      return `border-purple-500/40 bg-purple-500/10 text-purple-400`;
    case `Pro Trial`:
      return `border-amber-500/40 bg-amber-500/10 text-amber-400`;
    case `Qualified`:
      return `border-cyan-500/40 bg-cyan-500/10 text-cyan-400`;
    case `Contacted`:
      return `border-blue-500/40 bg-blue-500/10 text-blue-400`;
    case `Lost`:
      return `border-zinc-700 bg-zinc-800/60 text-zinc-400`;
    default:
      return `border-titanium-border bg-titanium-elevated text-titanium-silver`;
  }
}
function _e() {
  let { user: d, isAdmin: f, login: ce, loginWithGoogle: p, logout: _e, openAuthModal: ve } = oe(),
    [x, S] = (0, _.useState)(`users`),
    [C, w] = (0, _.useState)(null),
    [T, E] = (0, _.useState)([]),
    [ye, be] = (0, _.useState)(!0),
    [D, O] = (0, _.useState)(!1),
    [k, xe] = (0, _.useState)(``),
    [A, j] = (0, _.useState)(`All`),
    [M, N] = (0, _.useState)(`table`),
    [P, F] = (0, _.useState)(null),
    [Se, I] = (0, _.useState)(!1),
    [Ce, L] = (0, _.useState)(!1),
    [R, z] = (0, _.useState)({
      name: ``,
      email: ``,
      company: ``,
      stage: `New Lead`,
      value: 120,
      score: 80,
      useCase: `Power Engineering`,
      notes: ``,
    }),
    [B, V] = (0, _.useState)([]),
    [H, we] = (0, _.useState)(!1),
    [U, Te] = (0, _.useState)(``),
    [W, G] = (0, _.useState)(`all`),
    [Ee, K] = (0, _.useState)(!1),
    [q, J] = (0, _.useState)({ name: ``, email: ``, tier: `pro` }),
    [De, Oe] = (0, _.useState)(null),
    [Y, ke] = (0, _.useState)(null),
    [Ae, je] = (0, _.useState)(!1),
    [Me, Ne] = (0, _.useState)(``),
    [Pe, Fe] = (0, _.useState)(``),
    [Ie, Le] = (0, _.useState)(!1),
    Re = async (e = !1) => {
      e ? O(!0) : be(!0);
      try {
        let [e, t] = await Promise.all([c.getStats(), c.getLeads()]);
        (w(e), E(t.leads));
      } catch (e) {
        (console.error(`Failed to load CRM data:`, e),
          m.error(`Could not load CRM data from server.`));
      } finally {
        (be(!1), O(!1));
      }
    },
    X = async (e = !1) => {
      e || we(!0);
      try {
        let e = await (await fetch(`/api/admin/users`)).json();
        Array.isArray(e.users) && V(e.users);
      } catch (e) {
        (console.error(`Failed to load users:`, e),
          m.error(`Could not load user accounts from database.`));
      } finally {
        we(!1);
      }
    },
    ze = async () => {
      je(!0);
      try {
        let e = await (await fetch(`/api/health`)).json();
        ke(e);
      } catch (e) {
        console.error(`Failed to load system health:`, e);
      } finally {
        je(!1);
      }
    };
  (0, _.useEffect)(() => {
    f && (Re(), X(), ze());
  }, [f]);
  let Be = async (e, t) => {
      try {
        let n = await (
          await fetch(`/api/admin/users/${e}`, {
            method: `PATCH`,
            headers: { "Content-Type": `application/json` },
            body: JSON.stringify({ isVerified: !t }),
          })
        ).json();
        n.success
          ? (V((n) => n.map((n) => (n.id === e ? { ...n, isVerified: !t } : n))),
            m.success(
              t ? `User set to unverified status.` : `User email manually verified and accepted.`,
            ))
          : m.error(n.error || `Failed to update verification.`);
      } catch {
        m.error(`Network error updating user.`);
      }
    },
    Ve = async (e, t) => {
      try {
        let n = await (
          await fetch(`/api/admin/users/${e}`, {
            method: `PATCH`,
            headers: { "Content-Type": `application/json` },
            body: JSON.stringify({ licenseActive: !t }),
          })
        ).json();
        n.success
          ? (V((n) => n.map((n) => (n.id === e ? { ...n, licenseActive: !t } : n))),
            m.success(t ? `Desktop license key revoked.` : `Desktop license key activated.`))
          : m.error(n.error || `Failed to toggle license.`);
      } catch {
        m.error(`Network error toggling license.`);
      }
    },
    He = async (e, t) => {
      try {
        let n = await (
          await fetch(`/api/admin/users/${e}`, {
            method: `PATCH`,
            headers: { "Content-Type": `application/json` },
            body: JSON.stringify({ tier: t }),
          })
        ).json();
        n.success
          ? (V((n) => n.map((n) => (n.id === e ? { ...n, tier: t } : n))),
            m.success(`User upgraded to ${t.toUpperCase()} tier.`))
          : m.error(n.error || `Failed to change tier.`);
      } catch {
        m.error(`Network error changing tier.`);
      }
    },
    Ue = async (e) => {
      if ((e.preventDefault(), !q.email.includes(`@`))) {
        m.error(`Valid email required.`);
        return;
      }
      try {
        let e = await (
          await fetch(`/api/admin/invite`, {
            method: `POST`,
            headers: { "Content-Type": `application/json` },
            body: JSON.stringify({
              email: q.email.trim(),
              name: q.name.trim() || `Invited Developer`,
              tier: q.tier,
            }),
          })
        ).json();
        e.success
          ? (m.success(
              `User invited! Verification and software license key dispatched to ${q.email}.`,
            ),
            K(!1),
            J({ name: ``, email: ``, tier: `pro` }),
            X(!0))
          : m.error(e.error || `Failed to send invitation.`);
      } catch {
        m.error(`Network error sending invite.`);
      }
    },
    We = (e, t) => {
      (navigator.clipboard.writeText(e),
        Oe(t),
        m.success(`License key copied to clipboard!`),
        setTimeout(() => Oe(null), 2e3));
    },
    Z = (0, _.useMemo)(() => {
      let e = B.length,
        t = B.filter((e) => e.isVerified).length;
      return {
        total: e,
        verified: t,
        activeLicenses: B.filter((e) => e.licenseActive).length,
        proTier: B.filter((e) => e.tier === `pro` || e.tier === `enterprise`).length,
        pending: e - t,
        totalTokensBurned: B.reduce((e, t) => e + (t.tokenQuota?.usedTokens || 0), 0),
        totalPromptTokens: B.reduce((e, t) => e + (t.tokenQuota?.promptTokens || 0), 0),
        totalCompletionTokens: B.reduce((e, t) => e + (t.tokenQuota?.completionTokens || 0), 0),
      };
    }, [B]),
    Ge = (0, _.useMemo)(
      () =>
        B.filter((e) => {
          let t = U.toLowerCase().trim(),
            n =
              !t ||
              e.email.toLowerCase().includes(t) ||
              e.name.toLowerCase().includes(t) ||
              (e.licenseKey && e.licenseKey.toLowerCase().includes(t)),
            r = !0;
          return (
            W === `verified` && (r = e.isVerified),
            W === `pending` && (r = !e.isVerified),
            W === `activeLicense` && (r = e.licenseActive),
            n && r
          );
        }),
      [B, U, W],
    ),
    Ke = async (e, t) => {
      try {
        let n = await c.updateLead(e, { stage: t });
        (E((t) => t.map((t) => (t.id === e ? n : t))),
          P && P.id === e && F(n),
          m.success(`Updated stage to ${t}`),
          c
            .getStats()
            .then(w)
            .catch(() => {}));
      } catch {
        m.error(`Failed to update lead stage.`);
      }
    },
    qe = async (e) => {
      if (window.confirm(`Are you sure you want to remove this lead from the CRM pipeline?`))
        try {
          (await c.deleteLead(e),
            E((t) => t.filter((t) => t.id !== e)),
            P && P.id === e && (I(!1), F(null)),
            m.success(`Lead removed successfully.`),
            c
              .getStats()
              .then(w)
              .catch(() => {}));
        } catch {
          m.error(`Failed to delete lead.`);
        }
    },
    Je = async (e) => {
      if ((e.preventDefault(), !R.email.includes(`@`))) {
        m.error(`Please enter a valid email address.`);
        return;
      }
      try {
        let e = await c.createLead({
          name: R.name.trim() || `Anonymous Lead`,
          email: R.email.trim(),
          company: R.company.trim() || `Independent`,
          stage: R.stage,
          value: Number(R.value) || 0,
          score: Number(R.score) || 75,
          useCase: R.useCase,
          notes: R.notes.trim(),
        });
        (E((t) => [e, ...t]),
          L(!1),
          z({
            name: ``,
            email: ``,
            company: ``,
            stage: `New Lead`,
            value: 120,
            score: 80,
            useCase: `Power Engineering`,
            notes: ``,
          }),
          m.success(`Lead created successfully.`),
          c
            .getStats()
            .then(w)
            .catch(() => {}));
      } catch (e) {
        let t = e instanceof Error ? e.message : `Failed to create lead.`;
        m.error(t);
      }
    },
    Ye = async () => {
      try {
        (await c.exportCsv(), m.success(`CRM Leads exported to CSV successfully.`));
      } catch {
        m.error(`Failed to export leads.`);
      }
    },
    Q = (0, _.useMemo)(
      () =>
        T.filter((e) => {
          let t = A === `All` || e.stage === A,
            n = k.toLowerCase().trim();
          if (!n) return t;
          let r =
            e.name.toLowerCase().includes(n) ||
            e.email.toLowerCase().includes(n) ||
            e.company.toLowerCase().includes(n) ||
            (e.useCase && e.useCase.toLowerCase().includes(n)) ||
            (e.notes && e.notes.toLowerCase().includes(n));
          return t && r;
        }),
      [T, A, k],
    ),
    $ = (0, _.useMemo)(() => {
      let e = { All: T.length };
      return (
        b.forEach((t) => {
          e[t] = T.filter((e) => e.stage === t).length;
        }),
        e
      );
    }, [T]);
  return f
    ? (0, v.jsxDEV)(
        `div`,
        {
          className: `min-h-screen bg-obsidian text-stark selection:bg-emerald/20 selection:text-emerald`,
          children: [
            (0, v.jsxDEV)(
              `header`,
              {
                className: `sticky top-0 z-40 border-b border-titanium-border bg-obsidian/90 backdrop-blur-xl`,
                children: (0, v.jsxDEV)(
                  `div`,
                  {
                    className: `mx-auto flex h-16 max-w-7xl items-center justify-between px-5`,
                    children: [
                      (0, v.jsxDEV)(
                        `div`,
                        {
                          className: `flex items-center gap-4`,
                          children: [
                            (0, v.jsxDEV)(
                              u,
                              {
                                to: `/`,
                                className: `flex items-center gap-2 text-xs font-medium text-titanium-silver transition-colors hover:text-stark`,
                                children: [
                                  (0, v.jsxDEV)(
                                    le,
                                    { className: `h-4 w-4 text-emerald` },
                                    void 0,
                                    !1,
                                    { fileName: y, lineNumber: 491, columnNumber: 15 },
                                    this,
                                  ),
                                  (0, v.jsxDEV)(
                                    `span`,
                                    { className: `hidden sm:inline`, children: `Landing Page` },
                                    void 0,
                                    !1,
                                    { fileName: y, lineNumber: 492, columnNumber: 15 },
                                    this,
                                  ),
                                ],
                              },
                              void 0,
                              !0,
                              { fileName: y, lineNumber: 490, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `div`,
                              { className: `h-4 w-px bg-titanium-border` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 495, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `div`,
                              {
                                className: `flex items-center gap-2.5`,
                                children: [
                                  (0, v.jsxDEV)(
                                    `span`,
                                    {
                                      className: `font-mono text-sm font-bold tracking-[0.2em] text-stark`,
                                      children: `VESPER`,
                                    },
                                    void 0,
                                    !1,
                                    { fileName: y, lineNumber: 498, columnNumber: 15 },
                                    this,
                                  ),
                                  (0, v.jsxDEV)(
                                    `span`,
                                    {
                                      className: `flex items-center gap-1.5 rounded-md border border-emerald/40 bg-emerald/10 px-2 py-0.5 font-mono text-[10px] text-emerald`,
                                      children: [
                                        (0, v.jsxDEV)(
                                          `span`,
                                          {
                                            className: `h-1.5 w-1.5 rounded-full bg-emerald animate-pulse`,
                                          },
                                          void 0,
                                          !1,
                                          { fileName: y, lineNumber: 500, columnNumber: 17 },
                                          this,
                                        ),
                                        (0, v.jsxDEV)(
                                          `span`,
                                          { children: `ADMIN CONSOLE` },
                                          void 0,
                                          !1,
                                          { fileName: y, lineNumber: 501, columnNumber: 17 },
                                          this,
                                        ),
                                      ],
                                    },
                                    void 0,
                                    !0,
                                    { fileName: y, lineNumber: 499, columnNumber: 15 },
                                    this,
                                  ),
                                ],
                              },
                              void 0,
                              !0,
                              { fileName: y, lineNumber: 497, columnNumber: 13 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 489, columnNumber: 11 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `div`,
                        {
                          className: `flex items-center gap-3`,
                          children: [
                            x === `users` &&
                              (void 0)(
                                v.Fragment,
                                {
                                  children: [
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => X(!0),
                                        disabled: H,
                                        className: `flex items-center gap-1.5 rounded-lg border border-titanium-border bg-titanium px-3 py-1.5 text-xs font-mono text-titanium-silver transition-all hover:border-emerald/40 hover:text-stark`,
                                        title: `Refresh users and licenses`,
                                        children: [
                                          (void 0)(
                                            h,
                                            {
                                              className: `h-3.5 w-3.5 ${H ? `animate-spin text-emerald` : ``}`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 509, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            {
                                              className: `hidden sm:inline`,
                                              children: `Sync Users`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 510, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 508, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => K(!0),
                                        className: `flex items-center gap-1.5 rounded-lg bg-emerald px-3.5 py-1.5 text-xs font-semibold text-obsidian shadow transition-all hover:bg-emerald-400 active:scale-[0.98]`,
                                        children: [
                                          (void 0)(
                                            r,
                                            { className: `h-3.5 w-3.5 text-obsidian` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 513, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `Invite User` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 514, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 512, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 507, columnNumber: 38 },
                                this,
                              ),
                            x === `leads` &&
                              (void 0)(
                                v.Fragment,
                                {
                                  children: [
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => Re(!0),
                                        disabled: D,
                                        className: `flex items-center gap-1.5 rounded-lg border border-titanium-border bg-titanium px-3 py-1.5 text-xs font-mono text-titanium-silver transition-all hover:border-emerald/40 hover:text-stark`,
                                        title: `Refresh live CRM stats`,
                                        children: [
                                          (void 0)(
                                            h,
                                            {
                                              className: `h-3.5 w-3.5 ${D ? `animate-spin text-emerald` : ``}`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 520, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { className: `hidden sm:inline`, children: `Sync` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 521, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 519, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: Ye,
                                        className: `flex items-center gap-1.5 rounded-lg border border-titanium-border bg-titanium px-3 py-1.5 text-xs font-mono text-titanium-silver transition-all hover:border-emerald/40 hover:text-stark`,
                                        title: `Export leads to CSV`,
                                        children: [
                                          (void 0)(
                                            ee,
                                            { className: `h-3.5 w-3.5 text-emerald` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 525, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            {
                                              className: `hidden sm:inline`,
                                              children: `Export CSV`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 526, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 524, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => L(!0),
                                        className: `flex items-center gap-1.5 rounded-lg bg-stark px-3.5 py-1.5 text-xs font-semibold text-obsidian shadow transition-all hover:bg-white active:scale-[0.98]`,
                                        children: [
                                          (void 0)(
                                            fe,
                                            { className: `h-3.5 w-3.5 text-obsidian` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 530, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `New Lead` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 531, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 529, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 518, columnNumber: 38 },
                                this,
                              ),
                            x === `telemetry` &&
                              (void 0)(
                                `button`,
                                {
                                  type: `button`,
                                  onClick: ze,
                                  disabled: Ae,
                                  className: `flex items-center gap-1.5 rounded-lg border border-titanium-border bg-titanium px-3 py-1.5 text-xs font-mono text-titanium-silver transition-all hover:border-emerald/40 hover:text-stark`,
                                  children: [
                                    (void 0)(
                                      h,
                                      {
                                        className: `h-3.5 w-3.5 ${Ae ? `animate-spin text-emerald` : ``}`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 536, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `span`,
                                      {
                                        className: `hidden sm:inline`,
                                        children: `Refresh Telemetry`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 537, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 535, columnNumber: 42 },
                                this,
                              ),
                            (0, v.jsxDEV)(
                              `div`,
                              { className: `h-4 w-px bg-titanium-border` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 541, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `div`,
                              {
                                className: `flex items-center gap-2`,
                                children: [
                                  (0, v.jsxDEV)(
                                    `div`,
                                    {
                                      className: `flex h-7 w-7 items-center justify-center rounded-full bg-titanium-elevated font-mono text-xs text-stark border border-titanium-border`,
                                      children: d?.name?.charAt(0) || `A`,
                                    },
                                    void 0,
                                    !1,
                                    { fileName: y, lineNumber: 544, columnNumber: 15 },
                                    this,
                                  ),
                                  (0, v.jsxDEV)(
                                    `button`,
                                    {
                                      type: `button`,
                                      onClick: _e,
                                      className: `text-xs text-titanium-silver transition-colors hover:text-stark`,
                                      title: `Sign out of Admin session`,
                                      children: `Logout`,
                                    },
                                    void 0,
                                    !1,
                                    { fileName: y, lineNumber: 547, columnNumber: 15 },
                                    this,
                                  ),
                                ],
                              },
                              void 0,
                              !0,
                              { fileName: y, lineNumber: 543, columnNumber: 13 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 506, columnNumber: 11 },
                        this,
                      ),
                    ],
                  },
                  void 0,
                  !0,
                  { fileName: y, lineNumber: 488, columnNumber: 9 },
                  this,
                ),
              },
              void 0,
              !1,
              { fileName: y, lineNumber: 487, columnNumber: 7 },
              this,
            ),
            (0, v.jsxDEV)(
              `div`,
              {
                className: `border-b border-titanium-border bg-titanium/30 px-5 backdrop-blur-md`,
                children: (0, v.jsxDEV)(
                  `div`,
                  {
                    className: `mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto py-0`,
                    children: [
                      (0, v.jsxDEV)(
                        `button`,
                        {
                          type: `button`,
                          onClick: () => S(`users`),
                          className: `flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-mono transition-all whitespace-nowrap ${x === `users` ? `border-emerald text-emerald font-semibold` : `border-transparent text-titanium-silver hover:text-stark`}`,
                          children: [
                            (0, v.jsxDEV)(
                              g,
                              { className: `h-4 w-4` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 559, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              { children: `User Accounts & Licenses` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 560, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              {
                                className: `rounded-full bg-titanium-elevated px-2 py-0.5 text-[10px] text-emerald border border-titanium-border`,
                                children: B.length,
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 561, columnNumber: 13 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 558, columnNumber: 11 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `button`,
                        {
                          type: `button`,
                          onClick: () => S(`leads`),
                          className: `flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-mono transition-all whitespace-nowrap ${x === `leads` ? `border-emerald text-emerald font-semibold` : `border-transparent text-titanium-silver hover:text-stark`}`,
                          children: [
                            (0, v.jsxDEV)(
                              me,
                              { className: `h-4 w-4` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 567, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              { children: `CRM Sales Pipeline` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 568, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              {
                                className: `rounded-full bg-titanium-elevated px-2 py-0.5 text-[10px] text-stark border border-titanium-border`,
                                children: T.length,
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 569, columnNumber: 13 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 566, columnNumber: 11 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `button`,
                        {
                          type: `button`,
                          onClick: () => S(`telemetry`),
                          className: `flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-mono transition-all whitespace-nowrap ${x === `telemetry` ? `border-emerald text-emerald font-semibold` : `border-transparent text-titanium-silver hover:text-stark`}`,
                          children: [
                            (0, v.jsxDEV)(
                              pe,
                              { className: `h-4 w-4` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 575, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              { children: `Infrastructure Telemetry` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 576, columnNumber: 13 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              { className: `h-2 w-2 rounded-full bg-emerald animate-pulse` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 577, columnNumber: 13 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 574, columnNumber: 11 },
                        this,
                      ),
                    ],
                  },
                  void 0,
                  !0,
                  { fileName: y, lineNumber: 557, columnNumber: 9 },
                  this,
                ),
              },
              void 0,
              !1,
              { fileName: y, lineNumber: 556, columnNumber: 7 },
              this,
            ),
            (0, v.jsxDEV)(
              `main`,
              {
                className: `mx-auto max-w-7xl px-5 py-8`,
                children: [
                  x === `users` &&
                    (void 0)(
                      `div`,
                      {
                        className: `flex flex-col gap-8`,
                        children: [
                          (void 0)(
                            `section`,
                            {
                              className: `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6`,
                              children: [
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Total Accounts`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 594, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              g,
                                              { className: `h-4 w-4 text-titanium-silver` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 595, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 593, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: Z.total,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 597, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 flex items-center gap-1.5 font-mono text-[11px] text-emerald`,
                                          children: [
                                            (void 0)(
                                              s,
                                              { className: `h-3 w-3` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 601, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              `span`,
                                              { children: `MongoDB Atlas synced` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 602, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 600, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 592, columnNumber: 15 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Email Verified`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 609, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              he,
                                              { className: `h-4 w-4 text-emerald` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 610, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 608, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-emerald`,
                                          children: Z.verified,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 612, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                          children: `Nodemailer & Google OAuth`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 615, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 607, columnNumber: 15 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Active Workstations`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 623, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              l,
                                              { className: `h-4 w-4 text-cyan-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 624, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 622, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-cyan-400`,
                                          children: Z.activeLicenses,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 626, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                          children: `Desktop client gate verified`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 629, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 621, columnNumber: 15 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Tokens Burned`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 637, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              a,
                                              { className: `h-4 w-4 text-amber-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 638, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 636, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-amber-400`,
                                          children: Z.totalTokensBurned.toLocaleString(),
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 640, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                          children: [
                                            `P: `,
                                            Z.totalPromptTokens.toLocaleString(),
                                            ` | C: `,
                                            Z.totalCompletionTokens.toLocaleString(),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 643, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 635, columnNumber: 15 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Paid Subscribers`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 651, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              ue,
                                              { className: `h-4 w-4 text-purple-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 652, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 650, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: Z.proTier,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 654, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-purple-400`,
                                          children: `Pro ($29) & Enterprise`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 657, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 649, columnNumber: 15 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Pending PIN`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 665, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              t,
                                              { className: `h-4 w-4 text-rose-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 666, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 664, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-rose-400`,
                                          children: Z.pending,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 668, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                          children: `Awaiting email confirmation`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 671, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 663, columnNumber: 15 },
                                  this,
                                ),
                              ],
                            },
                            void 0,
                            !0,
                            { fileName: y, lineNumber: 590, columnNumber: 13 },
                            this,
                          ),
                          (void 0)(
                            `section`,
                            {
                              className: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`,
                              children: [
                                (void 0)(
                                  `div`,
                                  {
                                    className: `relative flex-1 max-w-md`,
                                    children: [
                                      (void 0)(
                                        e,
                                        {
                                          className: `absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-titanium-silver`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 680, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `input`,
                                        {
                                          type: `text`,
                                          placeholder: `Search users by name, email, license key...`,
                                          value: U,
                                          onChange: (e) => Te(e.target.value),
                                          className: `w-full rounded-xl border border-titanium-border bg-titanium pl-10 pr-4 py-2 text-xs text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 681, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 679, columnNumber: 15 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `flex flex-wrap items-center gap-2`,
                                    children: [
                                      (void 0)(
                                        `button`,
                                        {
                                          type: `button`,
                                          onClick: () => G(`all`),
                                          className: `rounded-lg px-3 py-1.5 text-xs font-mono transition-colors border ${W === `all` ? `border-emerald/40 bg-emerald/10 text-emerald` : `border-titanium-border bg-titanium text-titanium-silver hover:text-stark`}`,
                                          children: [`All (`, B.length, `)`],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 685, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `button`,
                                        {
                                          type: `button`,
                                          onClick: () => G(`verified`),
                                          className: `rounded-lg px-3 py-1.5 text-xs font-mono transition-colors border ${W === `verified` ? `border-emerald/40 bg-emerald/10 text-emerald` : `border-titanium-border bg-titanium text-titanium-silver hover:text-stark`}`,
                                          children: [`Verified (`, Z.verified, `)`],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 688, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `button`,
                                        {
                                          type: `button`,
                                          onClick: () => G(`pending`),
                                          className: `rounded-lg px-3 py-1.5 text-xs font-mono transition-colors border ${W === `pending` ? `border-amber-500/40 bg-amber-500/10 text-amber-400` : `border-titanium-border bg-titanium text-titanium-silver hover:text-stark`}`,
                                          children: [`Pending PIN (`, Z.pending, `)`],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 691, columnNumber: 17 },
                                        this,
                                      ),
                                      (void 0)(
                                        `button`,
                                        {
                                          type: `button`,
                                          onClick: () => G(`activeLicense`),
                                          className: `rounded-lg px-3 py-1.5 text-xs font-mono transition-colors border ${W === `activeLicense` ? `border-cyan-500/40 bg-cyan-500/10 text-cyan-400` : `border-titanium-border bg-titanium text-titanium-silver hover:text-stark`}`,
                                          children: [`Active Licenses (`, Z.activeLicenses, `)`],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 694, columnNumber: 17 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 684, columnNumber: 15 },
                                  this,
                                ),
                              ],
                            },
                            void 0,
                            !0,
                            { fileName: y, lineNumber: 678, columnNumber: 13 },
                            this,
                          ),
                          (void 0)(
                            `div`,
                            {
                              className: `overflow-hidden rounded-xl border border-titanium-border bg-titanium shadow-sm`,
                              children: (void 0)(
                                `div`,
                                {
                                  className: `overflow-x-auto`,
                                  children: (void 0)(
                                    `table`,
                                    {
                                      className: `w-full text-left text-xs`,
                                      children: [
                                        (void 0)(
                                          `thead`,
                                          {
                                            className: `border-b border-titanium-border bg-titanium-elevated font-mono text-[11px] uppercase tracking-wider text-titanium-silver`,
                                            children: (void 0)(
                                              `tr`,
                                              {
                                                children: [
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-5 py-3.5`,
                                                      children: `User Identity`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 706,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-4 py-3.5`,
                                                      children: `Auth Provider`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 707,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-4 py-3.5`,
                                                      children: `Verification Status`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 708,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-4 py-3.5`,
                                                      children: `Software License`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 709,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-4 py-3.5`,
                                                      children: `Subscription Tier`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 710,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-4 py-3.5`,
                                                      children: `Tokens Burned`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 711,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-4 py-3.5`,
                                                      children: `Usage Quota`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 712,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                  (void 0)(
                                                    `th`,
                                                    {
                                                      className: `px-5 py-3.5 text-right`,
                                                      children: `Admin Actions`,
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 713,
                                                      columnNumber: 23,
                                                    },
                                                    this,
                                                  ),
                                                ],
                                              },
                                              void 0,
                                              !0,
                                              { fileName: y, lineNumber: 705, columnNumber: 21 },
                                              this,
                                            ),
                                          },
                                          void 0,
                                          !1,
                                          { fileName: y, lineNumber: 704, columnNumber: 19 },
                                          this,
                                        ),
                                        (void 0)(
                                          `tbody`,
                                          {
                                            className: `divide-y divide-titanium-border font-sans`,
                                            children:
                                              Ge.length === 0
                                                ? (void 0)(
                                                    `tr`,
                                                    {
                                                      children: (void 0)(
                                                        `td`,
                                                        {
                                                          colSpan: 8,
                                                          className: `px-5 py-12 text-center text-titanium-silver`,
                                                          children: H
                                                            ? `Loading user accounts...`
                                                            : `No users match the search filters.`,
                                                        },
                                                        void 0,
                                                        !1,
                                                        {
                                                          fileName: y,
                                                          lineNumber: 718,
                                                          columnNumber: 25,
                                                        },
                                                        this,
                                                      ),
                                                    },
                                                    void 0,
                                                    !1,
                                                    {
                                                      fileName: y,
                                                      lineNumber: 717,
                                                      columnNumber: 51,
                                                    },
                                                    this,
                                                  )
                                                : Ge.map((e) =>
                                                    (void 0)(
                                                      `tr`,
                                                      {
                                                        className: `transition-colors hover:bg-titanium-elevated/60`,
                                                        children: [
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-5 py-3.5`,
                                                              children: (void 0)(
                                                                `div`,
                                                                {
                                                                  className: `flex items-center gap-3`,
                                                                  children: [
                                                                    (void 0)(
                                                                      `div`,
                                                                      {
                                                                        className: `flex h-8 w-8 items-center justify-center rounded-full bg-titanium-elevated font-mono text-xs font-bold text-stark border border-titanium-border`,
                                                                        children: e.name
                                                                          ? e.name
                                                                              .charAt(0)
                                                                              .toUpperCase()
                                                                          : `U`,
                                                                      },
                                                                      void 0,
                                                                      !1,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 725,
                                                                        columnNumber: 31,
                                                                      },
                                                                      this,
                                                                    ),
                                                                    (void 0)(
                                                                      `div`,
                                                                      {
                                                                        children: [
                                                                          (void 0)(
                                                                            `div`,
                                                                            {
                                                                              className: `font-semibold text-stark`,
                                                                              children:
                                                                                e.name ||
                                                                                `Anonymous User`,
                                                                            },
                                                                            void 0,
                                                                            !1,
                                                                            {
                                                                              fileName: y,
                                                                              lineNumber: 729,
                                                                              columnNumber: 33,
                                                                            },
                                                                            this,
                                                                          ),
                                                                          (void 0)(
                                                                            `div`,
                                                                            {
                                                                              className: `font-mono text-[11px] text-titanium-silver`,
                                                                              children: e.email,
                                                                            },
                                                                            void 0,
                                                                            !1,
                                                                            {
                                                                              fileName: y,
                                                                              lineNumber: 730,
                                                                              columnNumber: 33,
                                                                            },
                                                                            this,
                                                                          ),
                                                                        ],
                                                                      },
                                                                      void 0,
                                                                      !0,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 728,
                                                                        columnNumber: 31,
                                                                      },
                                                                      this,
                                                                    ),
                                                                  ],
                                                                },
                                                                void 0,
                                                                !0,
                                                                {
                                                                  fileName: y,
                                                                  lineNumber: 724,
                                                                  columnNumber: 29,
                                                                },
                                                                this,
                                                              ),
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 723,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-4 py-3.5`,
                                                              children:
                                                                e.provider === `google`
                                                                  ? (void 0)(
                                                                      `span`,
                                                                      {
                                                                        className: `inline-flex items-center gap-1.5 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] text-blue-400`,
                                                                        children: (void 0)(
                                                                          `span`,
                                                                          {
                                                                            children: `Google OAuth`,
                                                                          },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 738,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                      },
                                                                      void 0,
                                                                      !1,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 737,
                                                                        columnNumber: 56,
                                                                      },
                                                                      this,
                                                                    )
                                                                  : (void 0)(
                                                                      `span`,
                                                                      {
                                                                        className: `inline-flex items-center gap-1.5 rounded-md border border-titanium-border bg-titanium-elevated px-2 py-0.5 font-mono text-[10px] text-titanium-silver`,
                                                                        children: (void 0)(
                                                                          `span`,
                                                                          {
                                                                            children: `Email / Password`,
                                                                          },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 740,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                      },
                                                                      void 0,
                                                                      !1,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 739,
                                                                        columnNumber: 41,
                                                                      },
                                                                      this,
                                                                    ),
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 736,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-4 py-3.5`,
                                                              children: e.isVerified
                                                                ? (void 0)(
                                                                    `span`,
                                                                    {
                                                                      className: `inline-flex items-center gap-1.5 rounded-md border border-emerald/40 bg-emerald/10 px-2 py-0.5 font-mono text-[10px] text-emerald`,
                                                                      children: [
                                                                        (void 0)(
                                                                          i,
                                                                          { className: `h-3 w-3` },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 747,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                        (void 0)(
                                                                          `span`,
                                                                          { children: `Verified` },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 748,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                      ],
                                                                    },
                                                                    void 0,
                                                                    !0,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 746,
                                                                      columnNumber: 45,
                                                                    },
                                                                    this,
                                                                  )
                                                                : (void 0)(
                                                                    `div`,
                                                                    {
                                                                      className: `flex items-center gap-2`,
                                                                      children: [
                                                                        (void 0)(
                                                                          `span`,
                                                                          {
                                                                            className: `inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-400`,
                                                                            children: [
                                                                              (void 0)(
                                                                                ne,
                                                                                {
                                                                                  className: `h-3 w-3`,
                                                                                },
                                                                                void 0,
                                                                                !1,
                                                                                {
                                                                                  fileName: y,
                                                                                  lineNumber: 751,
                                                                                  columnNumber: 35,
                                                                                },
                                                                                this,
                                                                              ),
                                                                              (void 0)(
                                                                                `span`,
                                                                                {
                                                                                  children: `Pending PIN`,
                                                                                },
                                                                                void 0,
                                                                                !1,
                                                                                {
                                                                                  fileName: y,
                                                                                  lineNumber: 752,
                                                                                  columnNumber: 35,
                                                                                },
                                                                                this,
                                                                              ),
                                                                            ],
                                                                          },
                                                                          void 0,
                                                                          !0,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 750,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                        (void 0)(
                                                                          `button`,
                                                                          {
                                                                            type: `button`,
                                                                            onClick: () =>
                                                                              Be(e.id, !1),
                                                                            className: `rounded border border-titanium-border bg-titanium-elevated px-2 py-0.5 font-mono text-[10px] text-stark hover:border-emerald hover:text-emerald transition-colors`,
                                                                            title: `Manually verify and accept user`,
                                                                            children: `Accept Now`,
                                                                          },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 754,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                      ],
                                                                    },
                                                                    void 0,
                                                                    !0,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 749,
                                                                      columnNumber: 41,
                                                                    },
                                                                    this,
                                                                  ),
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 745,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-4 py-3.5`,
                                                              children: e.licenseKey
                                                                ? (void 0)(
                                                                    `div`,
                                                                    {
                                                                      className: `flex items-center gap-2`,
                                                                      children: [
                                                                        (void 0)(
                                                                          `div`,
                                                                          {
                                                                            className: `flex items-center gap-1 rounded bg-titanium-elevated px-2 py-1 font-mono text-[11px] text-stark border border-titanium-border`,
                                                                            children: [
                                                                              (void 0)(
                                                                                l,
                                                                                {
                                                                                  className: `h-3 w-3 text-titanium-silver`,
                                                                                },
                                                                                void 0,
                                                                                !1,
                                                                                {
                                                                                  fileName: y,
                                                                                  lineNumber: 764,
                                                                                  columnNumber: 35,
                                                                                },
                                                                                this,
                                                                              ),
                                                                              (void 0)(
                                                                                `span`,
                                                                                {
                                                                                  children:
                                                                                    e.licenseKey,
                                                                                },
                                                                                void 0,
                                                                                !1,
                                                                                {
                                                                                  fileName: y,
                                                                                  lineNumber: 765,
                                                                                  columnNumber: 35,
                                                                                },
                                                                                this,
                                                                              ),
                                                                            ],
                                                                          },
                                                                          void 0,
                                                                          !0,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 763,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                        (void 0)(
                                                                          `button`,
                                                                          {
                                                                            type: `button`,
                                                                            onClick: () =>
                                                                              We(
                                                                                e.licenseKey,
                                                                                e.id,
                                                                              ),
                                                                            className: `rounded p-1 text-titanium-silver hover:text-stark`,
                                                                            title: `Copy license key`,
                                                                            children:
                                                                              De === e.id
                                                                                ? (void 0)(
                                                                                    te,
                                                                                    {
                                                                                      className: `h-3.5 w-3.5 text-emerald`,
                                                                                    },
                                                                                    void 0,
                                                                                    !1,
                                                                                    {
                                                                                      fileName: y,
                                                                                      lineNumber: 768,
                                                                                      columnNumber: 59,
                                                                                    },
                                                                                    this,
                                                                                  )
                                                                                : (void 0)(
                                                                                    re,
                                                                                    {
                                                                                      className: `h-3.5 w-3.5`,
                                                                                    },
                                                                                    void 0,
                                                                                    !1,
                                                                                    {
                                                                                      fileName: y,
                                                                                      lineNumber: 768,
                                                                                      columnNumber: 108,
                                                                                    },
                                                                                    this,
                                                                                  ),
                                                                          },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 767,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                        (void 0)(
                                                                          `button`,
                                                                          {
                                                                            type: `button`,
                                                                            onClick: () =>
                                                                              Ve(
                                                                                e.id,
                                                                                e.licenseActive,
                                                                              ),
                                                                            className: `rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors ${e.licenseActive ? `bg-emerald/15 text-emerald border border-emerald/40` : `bg-zinc-800 text-zinc-400 border border-zinc-700`}`,
                                                                            title: `Toggle license active status`,
                                                                            children:
                                                                              e.licenseActive
                                                                                ? `Active`
                                                                                : `Revoked`,
                                                                          },
                                                                          void 0,
                                                                          !1,
                                                                          {
                                                                            fileName: y,
                                                                            lineNumber: 770,
                                                                            columnNumber: 33,
                                                                          },
                                                                          this,
                                                                        ),
                                                                      ],
                                                                    },
                                                                    void 0,
                                                                    !0,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 762,
                                                                      columnNumber: 45,
                                                                    },
                                                                    this,
                                                                  )
                                                                : (void 0)(
                                                                    `span`,
                                                                    {
                                                                      className: `font-mono text-[11px] text-titanium-silver`,
                                                                      children: `No key issued`,
                                                                    },
                                                                    void 0,
                                                                    !1,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 773,
                                                                      columnNumber: 40,
                                                                    },
                                                                    this,
                                                                  ),
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 761,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-4 py-3.5`,
                                                              children: (void 0)(
                                                                `select`,
                                                                {
                                                                  value: e.tier || `free`,
                                                                  onChange: (t) =>
                                                                    He(e.id, t.target.value),
                                                                  className: `rounded-lg border border-titanium-border bg-titanium-elevated px-2.5 py-1 font-mono text-xs text-stark focus:border-emerald focus:outline-none`,
                                                                  children: [
                                                                    (void 0)(
                                                                      `option`,
                                                                      {
                                                                        value: `free`,
                                                                        children: `Free Tier`,
                                                                      },
                                                                      void 0,
                                                                      !1,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 779,
                                                                        columnNumber: 31,
                                                                      },
                                                                      this,
                                                                    ),
                                                                    (void 0)(
                                                                      `option`,
                                                                      {
                                                                        value: `pro`,
                                                                        children: `Pro ($29/mo)`,
                                                                      },
                                                                      void 0,
                                                                      !1,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 780,
                                                                        columnNumber: 31,
                                                                      },
                                                                      this,
                                                                    ),
                                                                    (void 0)(
                                                                      `option`,
                                                                      {
                                                                        value: `enterprise`,
                                                                        children: `Enterprise`,
                                                                      },
                                                                      void 0,
                                                                      !1,
                                                                      {
                                                                        fileName: y,
                                                                        lineNumber: 781,
                                                                        columnNumber: 31,
                                                                      },
                                                                      this,
                                                                    ),
                                                                  ],
                                                                },
                                                                void 0,
                                                                !0,
                                                                {
                                                                  fileName: y,
                                                                  lineNumber: 778,
                                                                  columnNumber: 29,
                                                                },
                                                                this,
                                                              ),
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 777,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-4 py-3.5`,
                                                              children: [
                                                                (void 0)(
                                                                  `div`,
                                                                  {
                                                                    className: `font-mono text-xs font-semibold text-stark flex items-center gap-1.5`,
                                                                    children: [
                                                                      (void 0)(
                                                                        a,
                                                                        {
                                                                          className: `h-3 w-3 text-amber-400`,
                                                                        },
                                                                        void 0,
                                                                        !1,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 788,
                                                                          columnNumber: 31,
                                                                        },
                                                                        this,
                                                                      ),
                                                                      (void 0)(
                                                                        `span`,
                                                                        {
                                                                          children: (
                                                                            e.tokenQuota
                                                                              ?.usedTokens || 0
                                                                          ).toLocaleString(),
                                                                        },
                                                                        void 0,
                                                                        !1,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 789,
                                                                          columnNumber: 31,
                                                                        },
                                                                        this,
                                                                      ),
                                                                    ],
                                                                  },
                                                                  void 0,
                                                                  !0,
                                                                  {
                                                                    fileName: y,
                                                                    lineNumber: 787,
                                                                    columnNumber: 29,
                                                                  },
                                                                  this,
                                                                ),
                                                                (void 0)(
                                                                  `div`,
                                                                  {
                                                                    className: `font-mono text-[10px] text-titanium-silver`,
                                                                    children: [
                                                                      `P: `,
                                                                      (
                                                                        e.tokenQuota
                                                                          ?.promptTokens || 0
                                                                      ).toLocaleString(),
                                                                      ` | C: `,
                                                                      (
                                                                        e.tokenQuota
                                                                          ?.completionTokens || 0
                                                                      ).toLocaleString(),
                                                                    ],
                                                                  },
                                                                  void 0,
                                                                  !0,
                                                                  {
                                                                    fileName: y,
                                                                    lineNumber: 791,
                                                                    columnNumber: 29,
                                                                  },
                                                                  this,
                                                                ),
                                                              ],
                                                            },
                                                            void 0,
                                                            !0,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 786,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-4 py-3.5 font-mono text-[11px] text-titanium-silver`,
                                                              children:
                                                                e.tier === `enterprise`
                                                                  ? `Unlimited`
                                                                  : e.tier === `pro`
                                                                    ? `5,000 / mo`
                                                                    : `${e.usageQuota || 100} / mo`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 797,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `td`,
                                                            {
                                                              className: `px-5 py-3.5 text-right`,
                                                              children: (void 0)(
                                                                `div`,
                                                                {
                                                                  className: `flex items-center justify-end gap-2`,
                                                                  children: (void 0)(
                                                                    `button`,
                                                                    {
                                                                      type: `button`,
                                                                      onClick: () =>
                                                                        Be(e.id, e.isVerified),
                                                                      className: `rounded px-2 py-1 font-mono text-[10px] transition-colors ${e.isVerified ? `text-titanium-silver hover:text-rose-400` : `text-emerald hover:underline`}`,
                                                                      children: e.isVerified
                                                                        ? `Revoke Verify`
                                                                        : `Verify User`,
                                                                    },
                                                                    void 0,
                                                                    !1,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 804,
                                                                      columnNumber: 31,
                                                                    },
                                                                    this,
                                                                  ),
                                                                },
                                                                void 0,
                                                                !1,
                                                                {
                                                                  fileName: y,
                                                                  lineNumber: 803,
                                                                  columnNumber: 29,
                                                                },
                                                                this,
                                                              ),
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 802,
                                                              columnNumber: 27,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      e.id,
                                                      !0,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 721,
                                                        columnNumber: 54,
                                                      },
                                                      this,
                                                    ),
                                                  ),
                                          },
                                          void 0,
                                          !1,
                                          { fileName: y, lineNumber: 716, columnNumber: 19 },
                                          this,
                                        ),
                                      ],
                                    },
                                    void 0,
                                    !0,
                                    { fileName: y, lineNumber: 703, columnNumber: 17 },
                                    this,
                                  ),
                                },
                                void 0,
                                !1,
                                { fileName: y, lineNumber: 702, columnNumber: 15 },
                                this,
                              ),
                            },
                            void 0,
                            !1,
                            { fileName: y, lineNumber: 701, columnNumber: 13 },
                            this,
                          ),
                        ],
                      },
                      void 0,
                      !0,
                      { fileName: y, lineNumber: 588, columnNumber: 34 },
                      this,
                    ),
                  x === `leads` &&
                    (void 0)(
                      v.Fragment,
                      {
                        children: [
                          (void 0)(
                            `section`,
                            {
                              className: `mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5`,
                              children: [
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Total Leads`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 825, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              g,
                                              { className: `h-4 w-4 text-titanium-silver` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 826, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 824, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: C ? C.totalLeads : T.length,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 828, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 flex items-center gap-1.5 font-mono text-[11px] text-emerald`,
                                          children: [
                                            (void 0)(
                                              me,
                                              { className: `h-3 w-3` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 832, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              `span`,
                                              { children: `+14% this week` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 833, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 831, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 823, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Pipeline Value`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 840, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              de,
                                              { className: `h-4 w-4 text-emerald` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 841, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 839, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: [
                                            `$`,
                                            (
                                              C?.totalPipelineValue ??
                                              C?.pipelineValue ??
                                              0
                                            ).toLocaleString(),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 843, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                          children: `ARR expansion projection`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 846, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 838, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Win Rate`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 854, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              ue,
                                              { className: `h-4 w-4 text-amber-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 855, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 853, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: C ? `${C.conversionRate ?? 0}%` : `0%`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 857, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                          children: `Trial to paid velocity`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 860, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 852, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Qualified Leads`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 868, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              i,
                                              { className: `h-4 w-4 text-cyan-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 869, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 867, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: C
                                            ? (C.qualifiedLeads ?? C.leadsByStatus?.Qualified ?? 0)
                                            : 0,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 871, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-cyan-400`,
                                          children: `High intent builders`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 874, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 866, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `rounded-xl border border-titanium-border bg-titanium p-5 shadow-sm transition-all hover:border-titanium-border/80`,
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex items-center justify-between text-titanium-silver`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `font-mono text-xs uppercase tracking-wider`,
                                                children: `Active Pro Trials`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 880, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              t,
                                              { className: `h-4 w-4 text-amber-400` },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 881, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 879, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-3 font-mono text-2xl font-bold text-stark`,
                                          children: C
                                            ? (C.activeTrials ??
                                              C.proTrials ??
                                              C.leadsByStatus?.[`Pro Trial`] ??
                                              0)
                                            : 0,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 883, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 font-mono text-[11px] text-amber-400`,
                                          children: `In-app activation`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 886, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 878, columnNumber: 11 },
                                  this,
                                ),
                              ],
                            },
                            void 0,
                            !0,
                            { fileName: y, lineNumber: 821, columnNumber: 13 },
                            this,
                          ),
                          (void 0)(
                            `section`,
                            {
                              className: `mb-8 rounded-xl border border-titanium-border bg-titanium p-5`,
                              children: [
                                (void 0)(
                                  `div`,
                                  {
                                    className: `mb-3 flex items-center justify-between`,
                                    children: (void 0)(
                                      `h2`,
                                      {
                                        className: `font-mono text-xs uppercase tracking-wider text-titanium-silver`,
                                        children: `Pipeline Funnel Velocity`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 893, columnNumber: 13 },
                                      this,
                                    ),
                                  },
                                  void 0,
                                  !1,
                                  { fileName: y, lineNumber: 892, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `flex h-2.5 w-full overflow-hidden rounded-full bg-titanium-elevated`,
                                    children: b.map((e) => {
                                      let t = $[e] || 0,
                                        n = T.length > 0 ? (t / T.length) * 100 : 0;
                                      if (n === 0) return null;
                                      let r = `bg-titanium-silver`;
                                      return (
                                        e === `Closed Won` && (r = `bg-emerald`),
                                        e === `Enterprise Pilot` && (r = `bg-purple-500`),
                                        e === `Pro Trial` && (r = `bg-amber-500`),
                                        e === `Qualified` && (r = `bg-cyan-500`),
                                        e === `Contacted` && (r = `bg-blue-500`),
                                        e === `Lost` && (r = `bg-zinc-700`),
                                        (void 0)(
                                          `div`,
                                          {
                                            style: { width: `${n}%` },
                                            className: `${r} transition-all duration-300`,
                                            title: `${e}: ${t} leads (${n.toFixed(0)}%)`,
                                          },
                                          e,
                                          !1,
                                          { fileName: y, lineNumber: 910, columnNumber: 22 },
                                          this,
                                        )
                                      );
                                    }),
                                  },
                                  void 0,
                                  !1,
                                  { fileName: y, lineNumber: 898, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `mt-3 flex flex-wrap gap-4 pt-1 font-mono text-[11px]`,
                                    children: b.map((e) => {
                                      let t = $[e] || 0;
                                      return (void 0)(
                                        `button`,
                                        {
                                          type: `button`,
                                          onClick: () => j(A === e ? `All` : e),
                                          className: `flex items-center gap-1.5 transition-colors ${A === e ? `text-stark font-semibold` : `text-titanium-silver hover:text-stark`}`,
                                          children: [
                                            (void 0)(
                                              `span`,
                                              {
                                                className: `h-2 w-2 rounded-full ${e === `Closed Won` ? `bg-emerald` : e === `Enterprise Pilot` ? `bg-purple-500` : e === `Pro Trial` ? `bg-amber-500` : e === `Qualified` ? `bg-cyan-500` : e === `Contacted` ? `bg-blue-500` : e === `Lost` ? `bg-zinc-700` : `bg-titanium-silver`}`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 920, columnNumber: 19 },
                                              this,
                                            ),
                                            (void 0)(
                                              `span`,
                                              { children: [e, ` (`, t, `)`] },
                                              void 0,
                                              !0,
                                              { fileName: y, lineNumber: 921, columnNumber: 19 },
                                              this,
                                            ),
                                          ],
                                        },
                                        e,
                                        !0,
                                        { fileName: y, lineNumber: 919, columnNumber: 22 },
                                        this,
                                      );
                                    }),
                                  },
                                  void 0,
                                  !1,
                                  { fileName: y, lineNumber: 916, columnNumber: 11 },
                                  this,
                                ),
                              ],
                            },
                            void 0,
                            !0,
                            { fileName: y, lineNumber: 891, columnNumber: 9 },
                            this,
                          ),
                          (void 0)(
                            `section`,
                            {
                              className: `mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`,
                              children: [
                                (void 0)(
                                  `div`,
                                  {
                                    className: `relative flex-1 max-w-md`,
                                    children: [
                                      (void 0)(
                                        e,
                                        {
                                          className: `absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-titanium-silver`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 933, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `input`,
                                        {
                                          type: `text`,
                                          placeholder: `Search leads by name, email, company, notes...`,
                                          value: k,
                                          onChange: (e) => xe(e.target.value),
                                          className: `w-full rounded-xl border border-titanium-border bg-titanium pl-10 pr-4 py-2 text-xs text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 934, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 932, columnNumber: 11 },
                                  this,
                                ),
                                (void 0)(
                                  `div`,
                                  {
                                    className: `flex flex-wrap items-center gap-2`,
                                    children: [
                                      (void 0)(
                                        `select`,
                                        {
                                          value: A,
                                          onChange: (e) => j(e.target.value),
                                          className: `rounded-xl border border-titanium-border bg-titanium px-3 py-2 font-mono text-xs text-stark focus:border-emerald focus:outline-none`,
                                          children: [
                                            (void 0)(
                                              `option`,
                                              {
                                                value: `All`,
                                                children: [`All Stages (`, T.length, `)`],
                                              },
                                              void 0,
                                              !0,
                                              { fileName: y, lineNumber: 940, columnNumber: 15 },
                                              this,
                                            ),
                                            b.map((e) =>
                                              (void 0)(
                                                `option`,
                                                { value: e, children: [e, ` (`, $[e] || 0, `)`] },
                                                e,
                                                !0,
                                                { fileName: y, lineNumber: 941, columnNumber: 36 },
                                                this,
                                              ),
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 939, columnNumber: 13 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `flex rounded-xl border border-titanium-border bg-titanium p-0.5`,
                                          children: [
                                            (void 0)(
                                              `button`,
                                              {
                                                type: `button`,
                                                onClick: () => N(`table`),
                                                className: `rounded-lg px-3 py-1.5 text-xs font-mono transition-colors ${M === `table` ? `bg-titanium-elevated text-stark font-semibold` : `text-titanium-silver hover:text-stark`}`,
                                                children: `Table`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 947, columnNumber: 15 },
                                              this,
                                            ),
                                            (void 0)(
                                              `button`,
                                              {
                                                type: `button`,
                                                onClick: () => N(`kanban`),
                                                className: `rounded-lg px-3 py-1.5 text-xs font-mono transition-colors ${M === `kanban` ? `bg-titanium-elevated text-stark font-semibold` : `text-titanium-silver hover:text-stark`}`,
                                                children: `Cards`,
                                              },
                                              void 0,
                                              !1,
                                              { fileName: y, lineNumber: 950, columnNumber: 15 },
                                              this,
                                            ),
                                          ],
                                        },
                                        void 0,
                                        !0,
                                        { fileName: y, lineNumber: 946, columnNumber: 13 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 938, columnNumber: 11 },
                                  this,
                                ),
                              ],
                            },
                            void 0,
                            !0,
                            { fileName: y, lineNumber: 930, columnNumber: 9 },
                            this,
                          ),
                          M === `table` &&
                            (void 0)(
                              `div`,
                              {
                                className: `overflow-hidden rounded-xl border border-titanium-border bg-titanium shadow-sm`,
                                children: (void 0)(
                                  `div`,
                                  {
                                    className: `overflow-x-auto`,
                                    children: (void 0)(
                                      `table`,
                                      {
                                        className: `w-full text-left text-xs`,
                                        children: [
                                          (void 0)(
                                            `thead`,
                                            {
                                              className: `border-b border-titanium-border bg-titanium-elevated font-mono text-[11px] uppercase tracking-wider text-titanium-silver`,
                                              children: (void 0)(
                                                `tr`,
                                                {
                                                  children: [
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-5 py-3.5`,
                                                        children: `Lead / Contact`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 963,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-4 py-3.5`,
                                                        children: `Company & Role`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 964,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-4 py-3.5`,
                                                        children: `Pipeline Stage`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 965,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-4 py-3.5`,
                                                        children: `Deal Value`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 966,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-4 py-3.5`,
                                                        children: `Score`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 967,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-4 py-3.5`,
                                                        children: `Last Touch`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 968,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `th`,
                                                      {
                                                        className: `px-5 py-3.5 text-right`,
                                                        children: `Actions`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 969,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                  ],
                                                },
                                                void 0,
                                                !0,
                                                { fileName: y, lineNumber: 962, columnNumber: 19 },
                                                this,
                                              ),
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 961, columnNumber: 17 },
                                            this,
                                          ),
                                          (void 0)(
                                            `tbody`,
                                            {
                                              className: `divide-y divide-titanium-border font-sans`,
                                              children:
                                                Q.length === 0
                                                  ? (void 0)(
                                                      `tr`,
                                                      {
                                                        children: (void 0)(
                                                          `td`,
                                                          {
                                                            colSpan: 7,
                                                            className: `px-5 py-12 text-center text-titanium-silver`,
                                                            children: `No leads match the active search and stage criteria.`,
                                                          },
                                                          void 0,
                                                          !1,
                                                          {
                                                            fileName: y,
                                                            lineNumber: 974,
                                                            columnNumber: 23,
                                                          },
                                                          this,
                                                        ),
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 973,
                                                        columnNumber: 49,
                                                      },
                                                      this,
                                                    )
                                                  : Q.map((e) =>
                                                      (void 0)(
                                                        `tr`,
                                                        {
                                                          className: `transition-colors hover:bg-titanium-elevated/60`,
                                                          children: [
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-5 py-3.5`,
                                                                children: [
                                                                  (void 0)(
                                                                    `div`,
                                                                    {
                                                                      className: `font-semibold text-stark`,
                                                                      children: e.name,
                                                                    },
                                                                    void 0,
                                                                    !1,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 980,
                                                                      columnNumber: 27,
                                                                    },
                                                                    this,
                                                                  ),
                                                                  (void 0)(
                                                                    `div`,
                                                                    {
                                                                      className: `font-mono text-[11px] text-titanium-silver`,
                                                                      children: e.email,
                                                                    },
                                                                    void 0,
                                                                    !1,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 981,
                                                                      columnNumber: 27,
                                                                    },
                                                                    this,
                                                                  ),
                                                                ],
                                                              },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 979,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-4 py-3.5`,
                                                                children: [
                                                                  (void 0)(
                                                                    `div`,
                                                                    {
                                                                      className: `text-stark font-medium`,
                                                                      children: e.company,
                                                                    },
                                                                    void 0,
                                                                    !1,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 988,
                                                                      columnNumber: 27,
                                                                    },
                                                                    this,
                                                                  ),
                                                                  (void 0)(
                                                                    `div`,
                                                                    {
                                                                      className: `text-[11px] text-titanium-silver truncate max-w-[180px]`,
                                                                      children:
                                                                        e.useCase ||
                                                                        `Developer Workstation`,
                                                                    },
                                                                    void 0,
                                                                    !1,
                                                                    {
                                                                      fileName: y,
                                                                      lineNumber: 989,
                                                                      columnNumber: 27,
                                                                    },
                                                                    this,
                                                                  ),
                                                                ],
                                                              },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 987,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-4 py-3.5`,
                                                                children: (void 0)(
                                                                  `select`,
                                                                  {
                                                                    value: e.stage,
                                                                    onChange: (t) =>
                                                                      Ke(e.id, t.target.value),
                                                                    className: `rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors focus:outline-none ${ge(e.stage)}`,
                                                                    children: b.map((e) =>
                                                                      (void 0)(
                                                                        `option`,
                                                                        {
                                                                          value: e,
                                                                          className: `bg-titanium text-stark`,
                                                                          children: e,
                                                                        },
                                                                        e,
                                                                        !1,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 997,
                                                                          columnNumber: 50,
                                                                        },
                                                                        this,
                                                                      ),
                                                                    ),
                                                                  },
                                                                  void 0,
                                                                  !1,
                                                                  {
                                                                    fileName: y,
                                                                    lineNumber: 996,
                                                                    columnNumber: 27,
                                                                  },
                                                                  this,
                                                                ),
                                                              },
                                                              void 0,
                                                              !1,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 995,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-4 py-3.5 font-mono font-medium text-stark`,
                                                                children: [
                                                                  `$`,
                                                                  (
                                                                    e.dealValue ??
                                                                    e.value ??
                                                                    0
                                                                  ).toLocaleString(),
                                                                ],
                                                              },
                                                              void 0,
                                                              !0,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 1004,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-4 py-3.5`,
                                                                children: (void 0)(
                                                                  `div`,
                                                                  {
                                                                    className: `flex items-center gap-1.5 font-mono text-[11px]`,
                                                                    children: [
                                                                      (void 0)(
                                                                        `span`,
                                                                        {
                                                                          className: `h-2 w-2 rounded-full ${e.score >= 85 ? `bg-emerald` : e.score >= 70 ? `bg-amber-400` : `bg-titanium-silver`}`,
                                                                        },
                                                                        void 0,
                                                                        !1,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 1011,
                                                                          columnNumber: 29,
                                                                        },
                                                                        this,
                                                                      ),
                                                                      (void 0)(
                                                                        `span`,
                                                                        {
                                                                          children: [
                                                                            e.score,
                                                                            `/100`,
                                                                          ],
                                                                        },
                                                                        void 0,
                                                                        !0,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 1012,
                                                                          columnNumber: 29,
                                                                        },
                                                                        this,
                                                                      ),
                                                                    ],
                                                                  },
                                                                  void 0,
                                                                  !0,
                                                                  {
                                                                    fileName: y,
                                                                    lineNumber: 1010,
                                                                    columnNumber: 27,
                                                                  },
                                                                  this,
                                                                ),
                                                              },
                                                              void 0,
                                                              !1,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 1009,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-4 py-3.5 font-mono text-[11px] text-titanium-silver whitespace-nowrap`,
                                                                children:
                                                                  e.lastContacted ||
                                                                  e.createdAt?.slice(0, 10),
                                                              },
                                                              void 0,
                                                              !1,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 1017,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                            (void 0)(
                                                              `td`,
                                                              {
                                                                className: `px-5 py-3.5 text-right`,
                                                                children: (void 0)(
                                                                  `div`,
                                                                  {
                                                                    className: `flex items-center justify-end gap-2`,
                                                                    children: [
                                                                      (void 0)(
                                                                        `button`,
                                                                        {
                                                                          type: `button`,
                                                                          onClick: () => {
                                                                            (F(e), I(!0));
                                                                          },
                                                                          className: `rounded-lg border border-titanium-border bg-titanium-elevated px-2.5 py-1 font-mono text-[11px] text-titanium-silver hover:text-stark hover:border-titanium-silver/40`,
                                                                          title: `Inspect lead details`,
                                                                          children: `Details`,
                                                                        },
                                                                        void 0,
                                                                        !1,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 1024,
                                                                          columnNumber: 29,
                                                                        },
                                                                        this,
                                                                      ),
                                                                      (void 0)(
                                                                        `button`,
                                                                        {
                                                                          type: `button`,
                                                                          onClick: () => qe(e.id),
                                                                          className: `rounded-lg p-1 text-titanium-silver hover:text-rose-400`,
                                                                          title: `Delete lead`,
                                                                          children: (void 0)(
                                                                            o,
                                                                            {
                                                                              className: `h-3.5 w-3.5`,
                                                                            },
                                                                            void 0,
                                                                            !1,
                                                                            {
                                                                              fileName: y,
                                                                              lineNumber: 1031,
                                                                              columnNumber: 31,
                                                                            },
                                                                            this,
                                                                          ),
                                                                        },
                                                                        void 0,
                                                                        !1,
                                                                        {
                                                                          fileName: y,
                                                                          lineNumber: 1030,
                                                                          columnNumber: 29,
                                                                        },
                                                                        this,
                                                                      ),
                                                                    ],
                                                                  },
                                                                  void 0,
                                                                  !0,
                                                                  {
                                                                    fileName: y,
                                                                    lineNumber: 1023,
                                                                    columnNumber: 27,
                                                                  },
                                                                  this,
                                                                ),
                                                              },
                                                              void 0,
                                                              !1,
                                                              {
                                                                fileName: y,
                                                                lineNumber: 1022,
                                                                columnNumber: 25,
                                                              },
                                                              this,
                                                            ),
                                                          ],
                                                        },
                                                        e.id,
                                                        !0,
                                                        {
                                                          fileName: y,
                                                          lineNumber: 977,
                                                          columnNumber: 55,
                                                        },
                                                        this,
                                                      ),
                                                    ),
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 972, columnNumber: 17 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 960, columnNumber: 15 },
                                      this,
                                    ),
                                  },
                                  void 0,
                                  !1,
                                  { fileName: y, lineNumber: 959, columnNumber: 13 },
                                  this,
                                ),
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 958, columnNumber: 34 },
                              this,
                            ),
                          M === `kanban` &&
                            (void 0)(
                              `div`,
                              {
                                className: `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3`,
                                children: Q.map((e) =>
                                  (void 0)(
                                    `div`,
                                    {
                                      className: `flex flex-col justify-between rounded-xl border border-titanium-border bg-titanium p-5 transition-all hover:border-titanium-border/80`,
                                      children: [
                                        (void 0)(
                                          `div`,
                                          {
                                            children: [
                                              (void 0)(
                                                `div`,
                                                {
                                                  className: `flex items-start justify-between`,
                                                  children: [
                                                    (void 0)(
                                                      `div`,
                                                      {
                                                        children: [
                                                          (void 0)(
                                                            `h3`,
                                                            {
                                                              className: `font-semibold text-stark`,
                                                              children: e.name,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1047,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `p`,
                                                            {
                                                              className: `font-mono text-xs text-titanium-silver`,
                                                              children: e.email,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1048,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1046,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `span`,
                                                      {
                                                        className: `rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${ge(e.stage)}`,
                                                        children: e.stage,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1050,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                  ],
                                                },
                                                void 0,
                                                !0,
                                                { fileName: y, lineNumber: 1045, columnNumber: 19 },
                                                this,
                                              ),
                                              (void 0)(
                                                `div`,
                                                {
                                                  className: `mt-4 flex flex-col gap-2 rounded-lg border border-titanium-border bg-titanium-elevated p-3 text-xs`,
                                                  children: [
                                                    (void 0)(
                                                      `div`,
                                                      {
                                                        className: `flex justify-between`,
                                                        children: [
                                                          (void 0)(
                                                            `span`,
                                                            {
                                                              className: `text-titanium-silver`,
                                                              children: `Company:`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1057,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `span`,
                                                            {
                                                              className: `font-medium text-stark`,
                                                              children: e.company,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1058,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1056,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `div`,
                                                      {
                                                        className: `flex justify-between`,
                                                        children: [
                                                          (void 0)(
                                                            `span`,
                                                            {
                                                              className: `text-titanium-silver`,
                                                              children: `Deal Value:`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1061,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `span`,
                                                            {
                                                              className: `font-mono font-medium text-stark`,
                                                              children: [
                                                                `$`,
                                                                (
                                                                  e.dealValue ??
                                                                  e.value ??
                                                                  0
                                                                ).toLocaleString(),
                                                              ],
                                                            },
                                                            void 0,
                                                            !0,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1062,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1060,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `div`,
                                                      {
                                                        className: `flex justify-between`,
                                                        children: [
                                                          (void 0)(
                                                            `span`,
                                                            {
                                                              className: `text-titanium-silver`,
                                                              children: `Lead Score:`,
                                                            },
                                                            void 0,
                                                            !1,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1067,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                          (void 0)(
                                                            `span`,
                                                            {
                                                              className: `font-mono font-semibold text-emerald`,
                                                              children: [e.score, `/100`],
                                                            },
                                                            void 0,
                                                            !0,
                                                            {
                                                              fileName: y,
                                                              lineNumber: 1068,
                                                              columnNumber: 23,
                                                            },
                                                            this,
                                                          ),
                                                        ],
                                                      },
                                                      void 0,
                                                      !0,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1066,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                  ],
                                                },
                                                void 0,
                                                !0,
                                                { fileName: y, lineNumber: 1055, columnNumber: 19 },
                                                this,
                                              ),
                                              e.notes &&
                                                (void 0)(
                                                  `p`,
                                                  {
                                                    className: `mt-3 line-clamp-2 text-xs text-titanium-silver italic`,
                                                    children: [`"`, e.notes, `"`],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1072,
                                                    columnNumber: 34,
                                                  },
                                                  this,
                                                ),
                                            ],
                                          },
                                          void 0,
                                          !0,
                                          { fileName: y, lineNumber: 1044, columnNumber: 17 },
                                          this,
                                        ),
                                        (void 0)(
                                          `div`,
                                          {
                                            className: `mt-5 flex items-center justify-between pt-3 border-t border-titanium-border`,
                                            children: [
                                              (void 0)(
                                                `select`,
                                                {
                                                  value: e.stage,
                                                  onChange: (t) => Ke(e.id, t.target.value),
                                                  className: `rounded-md border border-titanium-border bg-titanium px-2 py-1 font-mono text-[10px] text-stark focus:outline-none`,
                                                  children: b.map((e) =>
                                                    (void 0)(
                                                      `option`,
                                                      { value: e, children: [`Move: `, e] },
                                                      e,
                                                      !0,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1079,
                                                        columnNumber: 42,
                                                      },
                                                      this,
                                                    ),
                                                  ),
                                                },
                                                void 0,
                                                !1,
                                                { fileName: y, lineNumber: 1078, columnNumber: 19 },
                                                this,
                                              ),
                                              (void 0)(
                                                `div`,
                                                {
                                                  className: `flex items-center gap-2`,
                                                  children: [
                                                    (void 0)(
                                                      `button`,
                                                      {
                                                        type: `button`,
                                                        onClick: () => {
                                                          (F(e), I(!0));
                                                        },
                                                        className: `font-mono text-xs text-titanium-silver hover:text-stark`,
                                                        children: `Inspect`,
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1085,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                    (void 0)(
                                                      `button`,
                                                      {
                                                        type: `button`,
                                                        onClick: () => qe(e.id),
                                                        className: `text-titanium-silver hover:text-rose-400`,
                                                        children: (void 0)(
                                                          o,
                                                          { className: `h-3.5 w-3.5` },
                                                          void 0,
                                                          !1,
                                                          {
                                                            fileName: y,
                                                            lineNumber: 1092,
                                                            columnNumber: 23,
                                                          },
                                                          this,
                                                        ),
                                                      },
                                                      void 0,
                                                      !1,
                                                      {
                                                        fileName: y,
                                                        lineNumber: 1091,
                                                        columnNumber: 21,
                                                      },
                                                      this,
                                                    ),
                                                  ],
                                                },
                                                void 0,
                                                !0,
                                                { fileName: y, lineNumber: 1084, columnNumber: 19 },
                                                this,
                                              ),
                                            ],
                                          },
                                          void 0,
                                          !0,
                                          { fileName: y, lineNumber: 1077, columnNumber: 17 },
                                          this,
                                        ),
                                      ],
                                    },
                                    e.id,
                                    !0,
                                    { fileName: y, lineNumber: 1043, columnNumber: 40 },
                                    this,
                                  ),
                                ),
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 1042, columnNumber: 35 },
                              this,
                            ),
                        ],
                      },
                      void 0,
                      !0,
                      { fileName: y, lineNumber: 819, columnNumber: 34 },
                      this,
                    ),
                  x === `telemetry` &&
                    (void 0)(
                      `div`,
                      {
                        className: `flex flex-col gap-6`,
                        children: (void 0)(
                          `div`,
                          {
                            className: `rounded-xl border border-titanium-border bg-titanium p-6`,
                            children: [
                              (void 0)(
                                `div`,
                                {
                                  className: `flex items-center justify-between border-b border-titanium-border pb-4`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `h2`,
                                            {
                                              className: `font-mono text-sm font-bold uppercase tracking-wider text-stark`,
                                              children: `System Health & Infrastructure Telemetry`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1107, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `p`,
                                            {
                                              className: `mt-1 text-xs text-titanium-silver`,
                                              children: `Live telemetry for database replica sets, Nodemailer SMTP transport, and desktop license gates.`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1110, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1106, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-2`,
                                        children: [
                                          (void 0)(
                                            `span`,
                                            {
                                              className: `flex h-2.5 w-2.5 rounded-full bg-emerald animate-pulse`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1115, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            {
                                              className: `font-mono text-xs font-semibold text-emerald`,
                                              children: `ONLINE & OPERATIONAL`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1116, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1114, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1105, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-titanium-border bg-titanium-elevated p-4`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `flex items-center justify-between text-titanium-silver`,
                                              children: [
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    className: `font-mono text-xs uppercase`,
                                                    children: `Primary Database`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1124,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  s,
                                                  { className: `h-4 w-4 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1125,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1123, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-2 font-mono text-base font-bold text-stark`,
                                              children: Y?.mongoConnected
                                                ? `MongoDB Atlas`
                                                : `Local Memory (Resilient)`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1127, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-1 font-mono text-[11px] text-titanium-silver truncate`,
                                              children: `cluster0.hbxhsws.mongodb.net`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1130, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-3 flex items-center gap-1.5 font-mono text-[10px] text-emerald`,
                                              children: [
                                                (void 0)(
                                                  i,
                                                  { className: `h-3 w-3` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1134,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  { children: `Replica Set Connected` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1135,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1133, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1122, columnNumber: 17 },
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
                                              className: `flex items-center justify-between text-titanium-silver`,
                                              children: [
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    className: `font-mono text-xs uppercase`,
                                                    children: `Fleet Token Burn`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1142,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  a,
                                                  { className: `h-4 w-4 text-amber-400` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1143,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1141, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-2 font-mono text-base font-bold text-amber-400`,
                                              children: [
                                                Z.totalTokensBurned.toLocaleString(),
                                                ` `,
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    className: `text-xs text-stark font-normal`,
                                                    children: `tokens`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1146,
                                                    columnNumber: 68,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1145, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                              children: [Z.activeLicenses, ` active workstations`],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1148, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-3 flex items-center gap-1.5 font-mono text-[10px] text-amber-400`,
                                              children: [
                                                (void 0)(
                                                  n,
                                                  { className: `h-3 w-3` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1152,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  { children: `Live Desktop REST Stream` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1153,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1151, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1140, columnNumber: 17 },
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
                                              className: `flex items-center justify-between text-titanium-silver`,
                                              children: [
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    className: `font-mono text-xs uppercase`,
                                                    children: `Email Dispatch`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1160,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  se,
                                                  { className: `h-4 w-4 text-cyan-400` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1161,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1159, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-2 font-mono text-base font-bold text-stark`,
                                              children: `Nodemailer SMTP`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1163, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                              children: `TLS 587 Gateway`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1166, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-3 flex items-center gap-1.5 font-mono text-[10px] text-cyan-400`,
                                              children: [
                                                (void 0)(
                                                  i,
                                                  { className: `h-3 w-3` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1170,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  { children: `PIN & License Delivery` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1171,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1169, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1158, columnNumber: 17 },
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
                                              className: `flex items-center justify-between text-titanium-silver`,
                                              children: [
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    className: `font-mono text-xs uppercase`,
                                                    children: `Software Gate`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1178,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  l,
                                                  { className: `h-4 w-4 text-purple-400` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1179,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1177, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-2 font-mono text-base font-bold text-stark`,
                                              children: `/api/license/verify`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1181, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                              children: `Hardware & Tier Gate`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1184, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-3 flex items-center gap-1.5 font-mono text-[10px] text-purple-400`,
                                              children: [
                                                (void 0)(
                                                  ie,
                                                  { className: `h-3 w-3` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1188,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  { children: `Cryptographic Verification` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1189,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1187, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1176, columnNumber: 17 },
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
                                              className: `flex items-center justify-between text-titanium-silver`,
                                              children: [
                                                (void 0)(
                                                  `span`,
                                                  {
                                                    className: `font-mono text-xs uppercase`,
                                                    children: `Speech Pipeline`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1196,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  n,
                                                  { className: `h-4 w-4 text-emerald` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1197,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1195, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-2 font-mono text-base font-bold text-stark`,
                                              children: `Low-Latency Hook`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1199, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-1 font-mono text-[11px] text-titanium-silver`,
                                              children: `Zero-Focus Steal Native`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1202, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `mt-3 flex items-center gap-1.5 font-mono text-[10px] text-emerald`,
                                              children: [
                                                (void 0)(
                                                  i,
                                                  { className: `h-3 w-3` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1206,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `span`,
                                                  { children: `Average Latency < 350ms` },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1207,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1205, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1194, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1120, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `mt-6 rounded-xl border border-titanium-border bg-titanium-elevated p-5`,
                                  children: [
                                    (void 0)(
                                      `h3`,
                                      {
                                        className: `font-mono text-xs font-semibold uppercase text-titanium-silver`,
                                        children: `Active Database Collections & Architecture`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1214, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4 font-mono text-xs`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-lg border border-titanium-border bg-titanium p-3`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] uppercase text-titanium-silver`,
                                                    children: `Collection`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1219,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-bold text-stark mt-0.5`,
                                                    children: `users`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1220,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] text-emerald mt-1`,
                                                    children: [B.length, ` documents`],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1221,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1218, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-lg border border-titanium-border bg-titanium p-3`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] uppercase text-titanium-silver`,
                                                    children: `Collection`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1224,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-bold text-stark mt-0.5`,
                                                    children: `leads`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1225,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] text-cyan-400 mt-1`,
                                                    children: [T.length, ` documents`],
                                                  },
                                                  void 0,
                                                  !0,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1226,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1223, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-lg border border-titanium-border bg-titanium p-3`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] uppercase text-titanium-silver`,
                                                    children: `Release`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1229,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-bold text-stark mt-0.5`,
                                                    children: `v1.0.0 Production`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1230,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] text-titanium-silver mt-1`,
                                                    children: `Desktop Suite Active`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1231,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1228, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `rounded-lg border border-titanium-border bg-titanium p-3`,
                                              children: [
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] uppercase text-titanium-silver`,
                                                    children: `Uptime`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1234,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `font-bold text-stark mt-0.5`,
                                                    children: Y?.uptime
                                                      ? `${Math.floor(Y.uptime / 60)} mins`
                                                      : `Live`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1235,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                                (void 0)(
                                                  `div`,
                                                  {
                                                    className: `text-[10px] text-emerald mt-1`,
                                                    children: `100% SLA`,
                                                  },
                                                  void 0,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1238,
                                                    columnNumber: 21,
                                                  },
                                                  this,
                                                ),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1233, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1217, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1213, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1104, columnNumber: 13 },
                          this,
                        ),
                      },
                      void 0,
                      !1,
                      { fileName: y, lineNumber: 1103, columnNumber: 38 },
                      this,
                    ),
                ],
              },
              void 0,
              !0,
              { fileName: y, lineNumber: 584, columnNumber: 7 },
              this,
            ),
            Se &&
              P &&
              (void 0)(
                `div`,
                {
                  className: `fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4`,
                  children: (void 0)(
                    `div`,
                    {
                      className: `w-full max-w-lg rounded-2xl border border-titanium-border bg-titanium p-6 shadow-2xl`,
                      children: [
                        (void 0)(
                          `div`,
                          {
                            className: `flex items-start justify-between border-b border-titanium-border pb-4`,
                            children: [
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `h3`,
                                      {
                                        className: `text-base font-bold text-stark`,
                                        children: P.name,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1254, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `font-mono text-xs text-titanium-silver`,
                                        children: P.email,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1255, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1253, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `button`,
                                {
                                  type: `button`,
                                  onClick: () => I(!1),
                                  className: `text-titanium-silver hover:text-stark`,
                                  children: `✕`,
                                },
                                void 0,
                                !1,
                                { fileName: y, lineNumber: 1257, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1252, columnNumber: 13 },
                          this,
                        ),
                        (void 0)(
                          `div`,
                          {
                            className: `mt-4 flex flex-col gap-4`,
                            children: [
                              (void 0)(
                                `div`,
                                {
                                  className: `grid grid-cols-2 gap-3 text-xs`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-titanium-border bg-titanium-elevated p-3`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `text-titanium-silver font-mono text-[10px] uppercase`,
                                              children: `Company`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1265, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `font-semibold text-stark mt-0.5`,
                                              children: P.company,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1268, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1264, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-titanium-border bg-titanium-elevated p-3`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `text-titanium-silver font-mono text-[10px] uppercase`,
                                              children: `Pipeline Value`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1271, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `font-mono font-semibold text-stark mt-0.5`,
                                              children: [
                                                `$`,
                                                (P.dealValue ?? P.value ?? 0).toLocaleString(),
                                              ],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1274, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1270, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-titanium-border bg-titanium-elevated p-3`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `text-titanium-silver font-mono text-[10px] uppercase`,
                                              children: `Stage`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1279, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `font-mono font-semibold text-emerald mt-0.5`,
                                              children: P.stage,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1280, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1278, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `rounded-xl border border-titanium-border bg-titanium-elevated p-3`,
                                        children: [
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `text-titanium-silver font-mono text-[10px] uppercase`,
                                              children: `Lead Score`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1285, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `div`,
                                            {
                                              className: `font-mono font-semibold text-stark mt-0.5`,
                                              children: [P.score, `/100`],
                                            },
                                            void 0,
                                            !0,
                                            { fileName: y, lineNumber: 1288, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1284, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1263, columnNumber: 15 },
                                this,
                              ),
                              P.useCase &&
                                (void 0)(
                                  `div`,
                                  {
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `font-mono text-[11px] text-titanium-silver uppercase`,
                                          children: `Environment & Workflow`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 1295, columnNumber: 19 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 rounded-xl border border-titanium-border bg-titanium-elevated p-3 text-xs text-stark`,
                                          children: P.useCase,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 1298, columnNumber: 19 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 1294, columnNumber: 38 },
                                  this,
                                ),
                              P.notes &&
                                (void 0)(
                                  `div`,
                                  {
                                    children: [
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `font-mono text-[11px] text-titanium-silver uppercase`,
                                          children: `Executive Notes & Logs`,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 1304, columnNumber: 19 },
                                        this,
                                      ),
                                      (void 0)(
                                        `div`,
                                        {
                                          className: `mt-1 rounded-xl border border-titanium-border bg-titanium-elevated p-3 text-xs text-titanium-silver leading-relaxed`,
                                          children: P.notes,
                                        },
                                        void 0,
                                        !1,
                                        { fileName: y, lineNumber: 1307, columnNumber: 19 },
                                        this,
                                      ),
                                    ],
                                  },
                                  void 0,
                                  !0,
                                  { fileName: y, lineNumber: 1303, columnNumber: 36 },
                                  this,
                                ),
                              (void 0)(
                                `div`,
                                {
                                  className: `pt-2 flex justify-between items-center border-t border-titanium-border`,
                                  children: [
                                    (void 0)(
                                      `span`,
                                      {
                                        className: `font-mono text-[10px] text-titanium-silver`,
                                        children: [`Recorded: `, P.createdAt || `Live Session`],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1313, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => I(!1),
                                        className: `rounded-lg bg-stark px-4 py-2 text-xs font-semibold text-obsidian hover:bg-white`,
                                        children: `Close`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1316, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1312, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1262, columnNumber: 13 },
                          this,
                        ),
                      ],
                    },
                    void 0,
                    !0,
                    { fileName: y, lineNumber: 1251, columnNumber: 11 },
                    this,
                  ),
                },
                void 0,
                !1,
                { fileName: y, lineNumber: 1250, columnNumber: 43 },
                this,
              ),
            Ce &&
              (void 0)(
                `div`,
                {
                  className: `fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4`,
                  children: (void 0)(
                    `div`,
                    {
                      className: `w-full max-w-lg rounded-2xl border border-titanium-border bg-titanium p-6 shadow-2xl`,
                      children: [
                        (void 0)(
                          `div`,
                          {
                            className: `flex items-center justify-between border-b border-titanium-border pb-4`,
                            children: [
                              (void 0)(
                                `h3`,
                                {
                                  className: `font-mono text-sm font-bold text-stark`,
                                  children: `Add New CRM Lead`,
                                },
                                void 0,
                                !1,
                                { fileName: y, lineNumber: 1330, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `button`,
                                {
                                  type: `button`,
                                  onClick: () => L(!1),
                                  className: `text-titanium-silver hover:text-stark`,
                                  children: `✕`,
                                },
                                void 0,
                                !1,
                                { fileName: y, lineNumber: 1331, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1329, columnNumber: 13 },
                          this,
                        ),
                        (void 0)(
                          `form`,
                          {
                            onSubmit: Je,
                            className: `mt-4 flex flex-col gap-4 text-xs`,
                            children: [
                              (void 0)(
                                `div`,
                                {
                                  className: `grid grid-cols-2 gap-3`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `label`,
                                            {
                                              className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                              children: `Full Name`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1339, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `input`,
                                            {
                                              type: `text`,
                                              required: !0,
                                              placeholder: `e.g. Jordan Hayes`,
                                              value: R.name,
                                              onChange: (e) => z({ ...R, name: e.target.value }),
                                              className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1342, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1338, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `label`,
                                            {
                                              className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                              children: `Work Email`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1348, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `input`,
                                            {
                                              type: `email`,
                                              required: !0,
                                              placeholder: `jordan@company.com`,
                                              value: R.email,
                                              onChange: (e) => z({ ...R, email: e.target.value }),
                                              className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1351, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1347, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1337, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `grid grid-cols-2 gap-3`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `label`,
                                            {
                                              className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                              children: `Company`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1360, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `input`,
                                            {
                                              type: `text`,
                                              placeholder: `e.g. Stripe, OpenAI, Studio`,
                                              value: R.company,
                                              onChange: (e) => z({ ...R, company: e.target.value }),
                                              className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1363, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1359, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `label`,
                                            {
                                              className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                              children: `Pipeline Stage`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1369, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `select`,
                                            {
                                              value: R.stage,
                                              onChange: (e) => z({ ...R, stage: e.target.value }),
                                              className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 font-mono text-stark focus:border-emerald focus:outline-none`,
                                              children: b.map((e) =>
                                                (void 0)(
                                                  `option`,
                                                  { value: e, children: e },
                                                  e,
                                                  !1,
                                                  {
                                                    fileName: y,
                                                    lineNumber: 1376,
                                                    columnNumber: 42,
                                                  },
                                                  this,
                                                ),
                                              ),
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1372, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1368, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1358, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `grid grid-cols-2 gap-3`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `label`,
                                            {
                                              className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                              children: `Deal Value ($ ARR)`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1385, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `input`,
                                            {
                                              type: `number`,
                                              min: `0`,
                                              step: `10`,
                                              value: R.value,
                                              onChange: (e) =>
                                                z({ ...R, value: Number(e.target.value) }),
                                              className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 font-mono text-stark focus:border-emerald focus:outline-none`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1388, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1384, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `div`,
                                      {
                                        children: [
                                          (void 0)(
                                            `label`,
                                            {
                                              className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                              children: `Lead Score (1-100)`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1394, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `input`,
                                            {
                                              type: `number`,
                                              min: `1`,
                                              max: `100`,
                                              value: R.score,
                                              onChange: (e) =>
                                                z({ ...R, score: Number(e.target.value) }),
                                              className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 font-mono text-stark focus:border-emerald focus:outline-none`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1397, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1393, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1383, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `label`,
                                      {
                                        className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                        children: `Use Case & Technical Environment`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1405, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `input`,
                                      {
                                        type: `text`,
                                        placeholder: `e.g. VS Code, Terminal, CUDA RTX 4090`,
                                        value: R.useCase,
                                        onChange: (e) => z({ ...R, useCase: e.target.value }),
                                        className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1408, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1404, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `label`,
                                      {
                                        className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                        children: `Discovery Notes`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1415, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `textarea`,
                                      {
                                        rows: 3,
                                        placeholder: `Inquiry notes, follow-up timeline, team size...`,
                                        value: R.notes,
                                        onChange: (e) => z({ ...R, notes: e.target.value }),
                                        className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1418, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1414, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `mt-2 flex justify-end gap-2 border-t border-titanium-border pt-4`,
                                  children: [
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => L(!1),
                                        className: `rounded-xl border border-titanium-border px-4 py-2 text-titanium-silver hover:text-stark`,
                                        children: `Cancel`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1425, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `submit`,
                                        className: `rounded-xl bg-stark px-5 py-2 font-semibold text-obsidian hover:bg-white`,
                                        children: `Create Lead`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1428, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1424, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1336, columnNumber: 13 },
                          this,
                        ),
                      ],
                    },
                    void 0,
                    !0,
                    { fileName: y, lineNumber: 1328, columnNumber: 11 },
                    this,
                  ),
                },
                void 0,
                !1,
                { fileName: y, lineNumber: 1327, columnNumber: 26 },
                this,
              ),
            Ee &&
              (void 0)(
                `div`,
                {
                  className: `fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4`,
                  children: (void 0)(
                    `div`,
                    {
                      className: `w-full max-w-lg rounded-2xl border border-titanium-border bg-titanium p-6 shadow-2xl`,
                      children: [
                        (void 0)(
                          `div`,
                          {
                            className: `flex items-center justify-between border-b border-titanium-border pb-4`,
                            children: [
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `h3`,
                                      {
                                        className: `font-mono text-sm font-bold text-stark`,
                                        children: `Invite Developer & Issue License`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1443, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `mt-0.5 text-xs text-titanium-silver`,
                                        children: `Provisions a new user account and dispatches an automated verification email with an official desktop license key.`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1444, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1442, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `button`,
                                {
                                  type: `button`,
                                  onClick: () => K(!1),
                                  className: `text-titanium-silver hover:text-stark`,
                                  children: `✕`,
                                },
                                void 0,
                                !1,
                                { fileName: y, lineNumber: 1448, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1441, columnNumber: 13 },
                          this,
                        ),
                        (void 0)(
                          `form`,
                          {
                            onSubmit: Ue,
                            className: `mt-4 flex flex-col gap-4 text-xs`,
                            children: [
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `label`,
                                      {
                                        className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                        children: `Developer Name`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1455, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `input`,
                                      {
                                        type: `text`,
                                        required: !0,
                                        placeholder: `e.g. Jordan Hayes`,
                                        value: q.name,
                                        onChange: (e) => J({ ...q, name: e.target.value }),
                                        className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1458, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1454, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `label`,
                                      {
                                        className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                        children: `Email Address`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1465, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `input`,
                                      {
                                        type: `email`,
                                        required: !0,
                                        placeholder: `jordan@company.com`,
                                        value: q.email,
                                        onChange: (e) => J({ ...q, email: e.target.value }),
                                        className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 text-stark placeholder-titanium-silver focus:border-emerald focus:outline-none`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1468, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1464, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  children: [
                                    (void 0)(
                                      `label`,
                                      {
                                        className: `mb-1 block font-mono text-[11px] text-titanium-silver`,
                                        children: `Initial Subscription Tier`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1475, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `select`,
                                      {
                                        value: q.tier,
                                        onChange: (e) => J({ ...q, tier: e.target.value }),
                                        className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3 py-2 font-mono text-stark focus:border-emerald focus:outline-none`,
                                        children: [
                                          (void 0)(
                                            `option`,
                                            {
                                              value: `free`,
                                              children: `Free Tier (100 dictations/mo)`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1482, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `option`,
                                            {
                                              value: `pro`,
                                              children: `Pro ($29/mo, 5,000 dictations/mo)`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1483, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `option`,
                                            {
                                              value: `enterprise`,
                                              children: `Enterprise (Unlimited, Dedicated SLA)`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1484, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1478, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1474, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `rounded-xl border border-titanium-border bg-titanium-elevated p-3 text-xs text-titanium-silver`,
                                  children: [
                                    (void 0)(
                                      `div`,
                                      {
                                        className: `flex items-center gap-1.5 font-mono text-[10px] text-emerald`,
                                        children: [
                                          (void 0)(
                                            se,
                                            { className: `h-3 w-3` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1490, columnNumber: 19 },
                                            this,
                                          ),
                                          (void 0)(
                                            `span`,
                                            { children: `Automated Nodemailer Dispatch` },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1491, columnNumber: 19 },
                                            this,
                                          ),
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1489, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `p`,
                                      {
                                        className: `mt-1 text-[11px] text-titanium-silver leading-relaxed`,
                                        children: [
                                          `The recipient will receive an onboarding email containing a 6-digit verification code and their pre-provisioned VESPER desktop software license key (`,
                                          (void 0)(
                                            `code`,
                                            {
                                              className: `text-emerald`,
                                              children: `VESPER-XXXX-XXXX-XXXX`,
                                            },
                                            void 0,
                                            !1,
                                            { fileName: y, lineNumber: 1494, columnNumber: 168 },
                                            this,
                                          ),
                                          `).`,
                                        ],
                                      },
                                      void 0,
                                      !0,
                                      { fileName: y, lineNumber: 1493, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1488, columnNumber: 15 },
                                this,
                              ),
                              (void 0)(
                                `div`,
                                {
                                  className: `mt-2 flex justify-end gap-2 border-t border-titanium-border pt-4`,
                                  children: [
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `button`,
                                        onClick: () => K(!1),
                                        className: `rounded-xl border border-titanium-border px-4 py-2 text-titanium-silver hover:text-stark`,
                                        children: `Cancel`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1499, columnNumber: 17 },
                                      this,
                                    ),
                                    (void 0)(
                                      `button`,
                                      {
                                        type: `submit`,
                                        className: `rounded-xl bg-emerald px-5 py-2 font-semibold text-obsidian hover:bg-emerald-400`,
                                        children: `Dispatch Invitation`,
                                      },
                                      void 0,
                                      !1,
                                      { fileName: y, lineNumber: 1502, columnNumber: 17 },
                                      this,
                                    ),
                                  ],
                                },
                                void 0,
                                !0,
                                { fileName: y, lineNumber: 1498, columnNumber: 15 },
                                this,
                              ),
                            ],
                          },
                          void 0,
                          !0,
                          { fileName: y, lineNumber: 1453, columnNumber: 13 },
                          this,
                        ),
                      ],
                    },
                    void 0,
                    !0,
                    { fileName: y, lineNumber: 1440, columnNumber: 11 },
                    this,
                  ),
                },
                void 0,
                !1,
                { fileName: y, lineNumber: 1439, columnNumber: 29 },
                this,
              ),
          ],
        },
        void 0,
        !0,
        { fileName: y, lineNumber: 485, columnNumber: 10 },
        this,
      )
    : (0, v.jsxDEV)(
        `div`,
        {
          className: `flex min-h-screen flex-col items-center justify-center bg-obsidian px-5 py-12 text-stark`,
          children: (0, v.jsxDEV)(
            `div`,
            {
              className: `w-full max-w-md rounded-2xl border border-titanium-border bg-titanium p-8 shadow-[0_24px_64px_rgba(0,0,0,0.8)]`,
              children: [
                (0, v.jsxDEV)(
                  `div`,
                  {
                    className: `mb-6 flex flex-col items-center text-center`,
                    children: [
                      (0, v.jsxDEV)(
                        `div`,
                        {
                          className: `mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald/40 bg-emerald/10 text-emerald shadow-[0_0_24px_rgba(16,185,129,0.2)]`,
                          children: (0, v.jsxDEV)(
                            ie,
                            { className: `h-6 w-6` },
                            void 0,
                            !1,
                            { fileName: y, lineNumber: 443, columnNumber: 15 },
                            this,
                          ),
                        },
                        void 0,
                        !1,
                        { fileName: y, lineNumber: 442, columnNumber: 13 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `h1`,
                        {
                          className: `font-mono text-xl font-bold tracking-tight text-stark`,
                          children: `VESPER CRM Administration`,
                        },
                        void 0,
                        !1,
                        { fileName: y, lineNumber: 445, columnNumber: 13 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `p`,
                        {
                          className: `mt-1 text-xs text-titanium-silver`,
                          children: `Restricted portal for pipeline telemetry, lead scoring, and trial governance.`,
                        },
                        void 0,
                        !1,
                        { fileName: y, lineNumber: 448, columnNumber: 13 },
                        this,
                      ),
                    ],
                  },
                  void 0,
                  !0,
                  { fileName: y, lineNumber: 441, columnNumber: 11 },
                  this,
                ),
                (0, v.jsxDEV)(
                  `form`,
                  {
                    onSubmit: async (e) => {
                      (e.preventDefault(), Le(!0));
                      try {
                        (await ce(Me, Pe), m.success(`Authenticated as Administrator`));
                      } catch (e) {
                        let t = e instanceof Error ? e.message : `Invalid credentials.`;
                        m.error(t);
                      } finally {
                        Le(!1);
                      }
                    },
                    className: `flex flex-col gap-4`,
                    children: [
                      (0, v.jsxDEV)(
                        `div`,
                        {
                          children: [
                            (0, v.jsxDEV)(
                              `label`,
                              {
                                className: `mb-1 block font-mono text-xs text-titanium-silver`,
                                children: `Admin Email`,
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 455, columnNumber: 15 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `input`,
                              {
                                type: `email`,
                                required: !0,
                                value: Me,
                                onChange: (e) => Ne(e.target.value),
                                className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3.5 py-2.5 font-mono text-xs text-stark placeholder-titanium-silver/50 focus:border-emerald focus:outline-none`,
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 458, columnNumber: 15 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 454, columnNumber: 13 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `div`,
                        {
                          children: [
                            (0, v.jsxDEV)(
                              `label`,
                              {
                                className: `mb-1 block font-mono text-xs text-titanium-silver`,
                                children: `Password`,
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 462, columnNumber: 15 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `input`,
                              {
                                type: `password`,
                                required: !0,
                                value: Pe,
                                onChange: (e) => Fe(e.target.value),
                                className: `w-full rounded-xl border border-titanium-border bg-titanium-elevated px-3.5 py-2.5 font-mono text-xs text-stark placeholder-titanium-silver/50 focus:border-emerald focus:outline-none`,
                              },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 463, columnNumber: 15 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 461, columnNumber: 13 },
                        this,
                      ),
                      (0, v.jsxDEV)(
                        `button`,
                        {
                          type: `submit`,
                          disabled: Ie,
                          className: `mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-stark px-4 py-3 text-xs font-bold text-obsidian shadow-lg transition-all hover:bg-white active:scale-[0.98]`,
                          children: [
                            (0, v.jsxDEV)(
                              ae,
                              { className: `h-4 w-4 text-obsidian` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 467, columnNumber: 15 },
                              this,
                            ),
                            (0, v.jsxDEV)(
                              `span`,
                              { children: Ie ? `Verifying...` : `Access Admin CRM` },
                              void 0,
                              !1,
                              { fileName: y, lineNumber: 468, columnNumber: 15 },
                              this,
                            ),
                          ],
                        },
                        void 0,
                        !0,
                        { fileName: y, lineNumber: 466, columnNumber: 13 },
                        this,
                      ),
                    ],
                  },
                  void 0,
                  !0,
                  { fileName: y, lineNumber: 453, columnNumber: 11 },
                  this,
                ),
                (0, v.jsxDEV)(
                  `div`,
                  {
                    className: `mt-6 flex items-center justify-center`,
                    children: (0, v.jsxDEV)(
                      u,
                      {
                        to: `/`,
                        className: `flex items-center gap-1.5 text-xs text-titanium-silver transition-colors hover:text-stark`,
                        children: [
                          (0, v.jsxDEV)(
                            le,
                            { className: `h-3.5 w-3.5` },
                            void 0,
                            !1,
                            { fileName: y, lineNumber: 474, columnNumber: 15 },
                            this,
                          ),
                          (0, v.jsxDEV)(
                            `span`,
                            { children: `Return to VESPER Home` },
                            void 0,
                            !1,
                            { fileName: y, lineNumber: 475, columnNumber: 15 },
                            this,
                          ),
                        ],
                      },
                      void 0,
                      !0,
                      { fileName: y, lineNumber: 473, columnNumber: 13 },
                      this,
                    ),
                  },
                  void 0,
                  !1,
                  { fileName: y, lineNumber: 472, columnNumber: 11 },
                  this,
                ),
              ],
            },
            void 0,
            !0,
            { fileName: y, lineNumber: 439, columnNumber: 9 },
            this,
          ),
        },
        void 0,
        !1,
        { fileName: y, lineNumber: 438, columnNumber: 12 },
        this,
      );
}
export { _e as component };
