import {
  Button,
  Heading,
  Input,
  Image,
  Card,
  Checkbox,
  Stack,
  Text,
  Box,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { useMemo, useState } from "react";
import { useEvents } from "../EventsContext";

export const EventsPage = () => {
  const { events = [], categories = [], loading } = useEvents();

  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);

  const toggleCategory = (id) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedCategoryIds([]);
  };

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const eventCategoryIds = event.categoryIds ?? [];

      // category filter: match ANY selected category
      const matchesCategory =
        selectedCategoryIds.length === 0 ||
        eventCategoryIds.some((id) => selectedCategoryIds.includes(id));

      if (!matchesCategory) return false;

      // search filter
      if (!q) return true;

      const title = (event.title ?? "").toLowerCase();
      const description = (event.description ?? "").toLowerCase();

      const categoryNamesText = eventCategoryIds
        .map((id) => categoryNameById.get(id))
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        title.includes(q) ||
        description.includes(q) ||
        categoryNamesText.includes(q)
      );
    });
  }, [events, q, selectedCategoryIds, categoryNameById]);

  const formatDateTime = (dateTime) =>
    new Date(dateTime).toLocaleString("nl-NL", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  if (loading) {
    return (
      <>
        <Heading mb={4}>List of events</Heading>
        <Text>Loading events...</Text>
      </>
    );
  }

  return (
    <>
      <Heading mb={4}>List of events</Heading>

      <Input
        placeholder="Search events..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        maxW="420px"
        mb={4}
      />

      <Box mb={6}>
        <Text fontWeight="semibold" mb={2}>
          Filter by categories
        </Text>

        <Stack gap={2}>
          {categories.map((c) => {
            const isChecked = selectedCategoryIds.includes(c.id);

            return (
              <Checkbox.Root
                key={c.id}
                checked={isChecked}
                onCheckedChange={() => toggleCategory(c.id)}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label>{c.name}</Checkbox.Label>
              </Checkbox.Root>
            );
          })}
        </Stack>

        <Stack direction="row" align="center" mt={3} gap={3}>
          <Button variant="outline" onClick={clearFilters}>
            Clear
          </Button>
          <Text>
            Showing {filteredEvents.length} of {events.length}
          </Text>
        </Stack>
      </Box>

      <Box
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          md: "1fr 1fr",
          lg: "1fr 1fr 1fr",
        }}
        gap={5}
        // Center cards on mobile
        justifyItems={{ base: "center", md: "stretch" }}
      >
        {filteredEvents.map((event) => {
          const categoryNamesArray = (event.categoryIds ?? [])
            .map((id) => categoryNameById.get(id))
            .filter(Boolean);

          return (
            <Card.Root
              key={event.id}
              borderRadius={10}
              width={{ base: "360px", md: "100%" }}
            >
              <Image src={event.image} borderTopRadius={10} maxH="150px" />

              <Card.Body>
                <Card.Title>{event.title}</Card.Title>
                <Card.Description>{event.description}</Card.Description>
              </Card.Body>

              <Card.Footer>
                {formatDateTime(event.startTime)} - {formatDateTime(event.endTime)}
                <br />
                Categories: {categoryNamesArray.join(" - ")}
              </Card.Footer>

              <Button
                as={RouterLink}
                to={`/event/${event.id}`}
                backgroundColor="teal.300"
                width="full"
              >
                Check out event
              </Button>
            </Card.Root>
          );
        })}
      </Box>
    </>
  );
};
