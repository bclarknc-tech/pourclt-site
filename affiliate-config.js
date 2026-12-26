// PourCLT affiliate settings. PLACEHOLDER VALUES: nothing is signed up yet.
// After each program approves you, replace the YOUR_... text with your ID and redeploy. Links work without IDs; they just earn nothing.
window.POUR_AFFILIATE = {
  viator_pid: "YOUR_VIATOR_PID",                  // Viator Partner ID (P00000000)
  viator_mcid: "YOUR_VIATOR_MCID",                // Viator mcid, shown in your partner link tool
  getyourguide_partner_id: "YOUR_GYG_PARTNER_ID", // GetYourGuide partner_id
  hotel_program: "booking",                       // "booking", "stay22" or "expedia"
  booking_aid: "YOUR_BOOKING_AID",
  adsense_client: "ca-pub-YOUR_PUBLISHER_ID",    // Google AdSense publisher ID; ads stay off until this and a slot ID are real
  adsense_slots: { top: "YOUR_AD_SLOT_TOP", bottom: "YOUR_AD_SLOT_BOTTOM" },
  stay22_aid: "YOUR_STAY22_AID",                  // confirm link format in the Stay22 dashboard
  expedia_params: "YOUR_EXPEDIA_TRACKING_PARAMS", // tracking query string from Expedia, e.g. key=value&key2=value2
  // FareHarbor (FHDN): paste each operator's full affiliate booking link next to its tour slug.
  fareharbor_links: {
    "clt-brewery": "YOUR_FAREHARBOR_LINK",
    "clt-food": "YOUR_FAREHARBOR_LINK",
    "clt-crawl": "YOUR_FAREHARBOR_LINK",
    "clt-history": "YOUR_FAREHARBOR_LINK",
    "clt-lake": "YOUR_FAREHARBOR_LINK",
  }
};
