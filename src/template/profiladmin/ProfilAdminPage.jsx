import React, { forwardRef } from "react";
import ProfilAdminTemplate from "./ProfilAdminTemplate.jsx";

const PLACEHOLDER_SECTIONS = [
  {
    type: "timeline",
    title: "Perjalanan Karir",
    items: [
      {
        label: "Perusahaan Contoh (placeholder)",
        period: "2023 — sekarang",
        description: "Deskripsi jobdesk placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
      },
      {
        label: "Perusahaan Sebelumnya (placeholder)",
        period: "2020 — 2023",
        description: "Deskripsi jobdesk placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
      },
    ],
  },
  {
    type: "timeline",
    title: "Sejarah Pendidikan",
    items: [
      {
        label: "Universitas Contoh (placeholder)",
        period: "2016 — 2020",
        description: "Deskripsi pendidikan placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
      },
    ],
  },
  {
    type: "tags",
    title: "Keahlian",
    items: [
      { label: "Quality Control", description: "Deskripsi keahlian placeholder.", percent: 80 },
      { label: "Production", description: "Deskripsi keahlian placeholder.", percent: 75 },
      { label: "Document Control", description: "Deskripsi keahlian placeholder.", percent: 70 },
    ],
  },
];

const PLACEHOLDER_CONTACTS = [
  { label: "Email", value: "email@contoh.id (placeholder)" },
  { label: "WhatsApp", value: "08xx-xxxx-xxxx (placeholder)" },
  { label: "LinkedIn", value: "linkedin.com/in/contoh (placeholder)" },
];

const ProfilAdminPage = forwardRef(
  (
    {
      firstName = "Wawan",
      lastName = "Wijanarko",
      roleTags = ["Quality Control", "Production"],
      locationTags = ["Surabaya", "Jawa Timur"],
      summary = "Halaman CV publik. Konten di bawah ini masih placeholder dan akan diisi lewat CMS Dashboard Admin.",
      photos = [],
      sections = PLACEHOLDER_SECTIONS,
      contacts = PLACEHOLDER_CONTACTS,
      appearance = {},
      accentColor = "#8b5cf6",
      bgColor = "#0b0b10",
      className = "",
      style = {},
      ...props
    },
    ref
  ) => (
    <ProfilAdminTemplate
      ref={ref}
      firstName={firstName}
      lastName={lastName}
      roleTags={roleTags}
      locationTags={locationTags}
      summary={summary}
      photos={photos}
      sections={sections}
      contacts={contacts}
      appearance={appearance}
      bgImage={appearance.bgSvgUrl || ""}
      accentColor={accentColor}
      bgColor={bgColor}
      className={className}
      style={style}
      {...props}
    />
  )
);

ProfilAdminPage.displayName = "ProfilAdminPage";

export default ProfilAdminPage;
