const STATES: Record<string, string> = {
  Ohio: "OH", Illinois: "IL", Tennessee: "TN", Colorado: "CO", Texas: "TX", Kentucky: "KY", Pennsylvania: "PA", Michigan: "MI",
  Wisconsin: "WI", Minnesota: "MN", Missouri: "MO", Georgia: "GA", "North Carolina": "NC", Indiana: "IN", Arizona: "AZ", Oregon: "OR",
};

export const shortPlace = (place: string) => place.replace(/, (.+)$/, (_, state: string) => `, ${STATES[state] ?? state}`);
