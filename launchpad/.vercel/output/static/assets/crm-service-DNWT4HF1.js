import { s as e } from "./index-B81mMJJ0.js";
var t = e(`activity`, [
    [
      `path`,
      {
        d: `M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2`,
        key: `169zse`,
      },
    ],
  ]),
  n = e(`check`, [[`path`, { d: `M20 6 9 17l-5-5`, key: `1gmf2c` }]]),
  r = e(`circle-check-big`, [
    [`path`, { d: `M21.801 10A10 10 0 1 1 17 3.335`, key: `yps3ct` }],
    [`path`, { d: `m9 11 3 3L22 4`, key: `1pflzl` }],
  ]),
  i = e(`clock`, [
    [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
    [`path`, { d: `M12 6v6l4 2`, key: `mmk7yg` }],
  ]),
  a = e(`database`, [
    [`ellipse`, { cx: `12`, cy: `5`, rx: `9`, ry: `3`, key: `msslwz` }],
    [`path`, { d: `M3 5V19A9 3 0 0 0 21 19V5`, key: `1wlel7` }],
    [`path`, { d: `M3 12A9 3 0 0 0 21 12`, key: `mv7ke4` }],
  ]),
  o = e(`download`, [
    [`path`, { d: `M12 15V3`, key: `m9g1x1` }],
    [`path`, { d: `M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`, key: `ih7n3h` }],
    [`path`, { d: `m7 10 5 5 5-5`, key: `brsn70` }],
  ]),
  s = e(`search`, [
    [`path`, { d: `m21 21-4.34-4.34`, key: `14j7rj` }],
    [`circle`, { cx: `11`, cy: `11`, r: `8`, key: `4ej97u` }],
  ]),
  c = e(`send`, [
    [
      `path`,
      {
        d: `M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z`,
        key: `1ffxy3`,
      },
    ],
    [`path`, { d: `m21.854 2.147-10.94 10.939`, key: `12cjpa` }],
  ]),
  l = e(`trash-2`, [
    [`path`, { d: `M10 11v6`, key: `nco0om` }],
    [`path`, { d: `M14 11v6`, key: `outv1u` }],
    [`path`, { d: `M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`, key: `miytrc` }],
    [`path`, { d: `M3 6h18`, key: `d0wm0j` }],
    [`path`, { d: `M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`, key: `e791ji` }],
  ]),
  u = e(`zap`, [
    [
      `path`,
      {
        d: `M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z`,
        key: `1xq2db`,
      },
    ],
  ]),
  d = {
    async getStats() {
      let e = await fetch(`/api/crm/stats`);
      if (!e.ok) throw Error(`Failed to load CRM stats`);
      return e.json();
    },
    async getLeads(e = ``, t = `All`) {
      let n = new URLSearchParams();
      (e && n.set(`q`, e), t && t !== `All` && n.set(`status`, t));
      let r = await fetch(`/api/crm/leads?${n.toString()}`);
      if (!r.ok) throw Error(`Failed to load CRM leads`);
      return r.json();
    },
    async createLead(e) {
      let t = {
          name: e.name,
          email: e.email,
          ...(e.company ? { company: e.company } : {}),
          ...(e.useCase ? { useCase: e.useCase } : {}),
          ...(e.platforms ? { platforms: e.platforms } : {}),
          ...(e.hardware ? { hardware: e.hardware } : {}),
          dealValue:
            typeof e.dealValue == `number` ? e.dealValue : typeof e.value == `number` ? e.value : 0,
          status: e.status || e.stage || `New Lead`,
          ...(e.notes ? { notes: e.notes } : {}),
        },
        n = await fetch(`/api/crm/leads`, {
          method: `POST`,
          headers: { "Content-Type": `application/json` },
          body: JSON.stringify(t),
        });
      if (!n.ok) throw Error(`Failed to create lead`);
      return (await n.json()).lead;
    },
    async updateLead(e, t) {
      let n = { ...t, ...(t.stage ? { status: t.stage } : {}) },
        r = await fetch(`/api/crm/leads/${e}`, {
          method: `PATCH`,
          headers: { "Content-Type": `application/json` },
          body: JSON.stringify(n),
        });
      if (!r.ok) throw Error(`Failed to update lead`);
      return (await r.json()).lead;
    },
    async deleteLead(e) {
      return (await fetch(`/api/crm/leads/${e}`, { method: `DELETE` })).ok;
    },
    async seedInitialLeads() {
      if (!(await fetch(`/api/crm/seed`, { method: `POST` })).ok)
        throw Error(`Failed to reset CRM leads`);
    },
    async seedPipeline() {
      return this.seedInitialLeads();
    },
    async exportCsv(e) {
      let t = e;
      if (((!t || t.length === 0) && (t = (await this.getLeads()).leads), !t || t.length === 0))
        return;
      let n = [
          `Ticket`,
          `Full Name`,
          `Email Address`,
          `Company`,
          `Stage`,
          `Deal Value ($)`,
          `Role / Use Case`,
          `Platforms`,
          `Hardware Target`,
          `Notes`,
          `Created At`,
        ],
        r = e.map((e) => [
          `"#${e.position}"`,
          `"${e.name.replace(/"/g, `""`)}"`,
          `"${e.email.replace(/"/g, `""`)}"`,
          `"${(e.company || ``).replace(/"/g, `""`)}"`,
          `"${e.status}"`,
          `"${e.dealValue || 0}"`,
          `"${e.useCase.replace(/"/g, `""`)}"`,
          `"${(e.platforms || []).join(`; `).replace(/"/g, `""`)}"`,
          `"${(e.hardware || `Unspecified`).replace(/"/g, `""`)}"`,
          `"${(e.notes || ``).replace(/"/g, `""`)}"`,
          `"${e.createdAt}"`,
        ]),
        i =
          `﻿` +
          [n.join(`,`), ...r.map((e) => e.join(`,`))].join(`\r
`),
        a = new Blob([i], { type: `text/csv;charset=utf-8;` }),
        o = URL.createObjectURL(a),
        s = document.createElement(`a`);
      ((s.href = o),
        s.setAttribute(`download`, `VESPER_CRM_Pipeline_${Date.now()}.csv`),
        document.body.appendChild(s),
        s.click(),
        document.body.removeChild(s),
        URL.revokeObjectURL(o));
    },
  };
export { s as a, i as c, t as d, c as i, r as l, u as n, o, l as r, a as s, d as t, n as u };
