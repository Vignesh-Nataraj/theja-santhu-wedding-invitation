// Edit this file to personalize the invitation. Photo paths may point to files in
// public/photos/ or to HTTPS URLs. Empty fields auto-detect the filenames in
// public/photos/README.md, then fall back to designed placeholders.
export const invitation = {
  couple: { displayName: "Theja and Santhu", names: ["Theja", "Santhu"] },
  groom: { name: "", introduction: "", photo: "" },
  bride: { name: "", introduction: "", photo: "" },
  // ISO 8601 with an explicit time-zone offset, e.g. YYYY-MM-DDTHH:mm:ss+05:30.
  wedding: { dateTime: "", dateLabel: "", timeLabel: "", venue: "", mapsQuery: "" },
  story: [
    { title: "The First Meeting", text: "", photo: "" },
    { title: "The First Conversation", text: "", photo: "" },
    { title: "When We Fell in Love", text: "", photo: "" },
    { title: "The Beginning of Forever", text: "", photo: "" }
  ],
  gallery: ["", "", "", "", "", ""],
  closingPhoto: "",
  events: [
    { name: "", dateTime: "", venue: "", mapsQuery: "", description: "" },
    { name: "", dateTime: "", venue: "", mapsQuery: "", description: "" },
    { name: "", dateTime: "", venue: "", mapsQuery: "", description: "" }
  ],
  families: { groom: "", bride: "" },
  // Add an audio file under public/assets and set its URL to enable music.
  music: "",
  rsvpEnabled: true
};
