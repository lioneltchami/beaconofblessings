export const project = {
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "status",
      title: "Manual status / fallback",
      type: "string",
      description:
        "Used when lifecycle mode is Manual, or when dates are missing.",
      options: {
        list: [
          { title: "Archived", value: "completed" },
          { title: "Current", value: "current" },
          { title: "Upcoming", value: "upcoming" },
        ],
      },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "lifecycleMode",
      title: "Lifecycle mode",
      type: "string",
      description:
        "Auto moves the project between Upcoming, Current, and Archived using the dates below.",
      initialValue: "auto",
      options: {
        list: [
          { title: "Auto by start/end dates", value: "auto" },
          { title: "Manual status", value: "manual" },
        ],
        layout: "radio",
      },
    },
    {
      name: "startDate",
      title: "Start date",
      type: "date",
      description:
        "When this date arrives, an automatic project appears under Current Projects.",
    },
    {
      name: "endDate",
      title: "End date",
      type: "date",
      description:
        "The archive uses this date if automatic archiving is enabled and no separate archive date is set. This does not confirm completion.",
    },
    {
      name: "archiveAfterDate",
      title: "Archive after date",
      type: "date",
      description:
        "Date the project should move into the archive. If empty, automatic projects use the end date.",
    },
    {
      name: "autoArchiveAfterEndDate",
      title: "Auto-archive after end date",
      type: "boolean",
      initialValue: true,
      description:
        "When enabled, automatic projects move to the archive after the end date if no archive-after date is set.",
    },
    {
      name: "archiveRecord",
      title: "Archive record",
      type: "reference",
      to: [{ type: "projectArchiveRecord" }],
      description:
        "Link an approved record after verifying the outcomes. Projects may appear in the archive before results are available.",
    },
    {
      name: "termsOfReference",
      title: "Term of Reference",
      type: "object",
      fields: [
        { name: "title", title: "Title", type: "string" },
        { name: "projectLead", title: "Project Lead", type: "string" },
        { name: "purpose", title: "Purpose", type: "text" },
        {
          name: "scope",
          title: "Scope",
          type: "array",
          of: [{ type: "string" }],
        },
        {
          name: "budget",
          title: "Budget",
          type: "object",
          fields: [
            { name: "amount", title: "Amount", type: "string" },
            { name: "notes", title: "Budget Notes", type: "text" },
          ],
        },
        {
          name: "timeline",
          title: "Timeline",
          type: "array",
          of: [{ type: "string" }],
        },
        {
          name: "responsibilities",
          title: "Responsibilities",
          type: "array",
          of: [{ type: "string" }],
        },
        {
          name: "deliverables",
          title: "Deliverables",
          type: "array",
          of: [{ type: "string" }],
        },
        {
          name: "successMeasures",
          title: "Success Measures",
          type: "array",
          of: [{ type: "string" }],
        },
        {
          name: "reporting",
          title: "Reporting Requirements",
          type: "array",
          of: [{ type: "string" }],
        },
      ],
    },
    {
      name: "date",
      title: "Date",
      type: "string",
      description: "e.g., 'June - September 2024' or '2026'",
    },
    {
      name: "budget",
      title: "Budget",
      type: "string",
      description: "e.g., 'N2.5M'",
    },
    {
      name: "description",
      title: "Description",
      type: "text",
    },
    {
      name: "impact",
      title: "Impact Points",
      type: "array",
      of: [{ type: "string" }],
    },
    {
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
    },
    {
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [{ name: "alt", title: "Alt Text", type: "string" }],
    },
  ],
};
