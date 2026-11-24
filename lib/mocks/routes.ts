import { MOCK_TODAY } from "@/lib/mocks/event";
import { SPACES } from "@/lib/mocks/spaces";

export const MOCKUP_LINKS = {
  home: "/demo/mockups/home",
  explore: "/demo/mockups/explore",
  plans: "/demo/mockups/home#planes",
  owners: "/demo/mockups/home#propietarios",
};

export const MOCKUP_SPACE_HREF = "/demo/mockups/space";

export const MOCKUP_BOOKING_HREF = "/demo/mockups/booking";

//! "Mis Reservas" has no mockup yet; point this at it once it exists
export const MOCKUP_BOOKINGS_HREF = "#";

export const MOCKUP_EVENT_HREF = "/demo/mockups/event";

export const MOCKUP_EVENT_TAB_HREFS = {
  summary: MOCKUP_EVENT_HREF,
  guests: `${MOCKUP_EVENT_HREF}/guests`,
};

export const MOCK_MIN_DATE = MOCK_TODAY.slice(0, 10);

export const MOCK_CITIES = Array.from(new Set(SPACES.map((space) => space.city))).sort();
