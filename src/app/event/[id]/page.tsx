import EventPageClient from "@/components/event/EventPageClient";

export default async function EventPage(props: PageProps<"/event/[id]">) {
  const { id } = await props.params;
  return <EventPageClient eventId={id} />;
}
