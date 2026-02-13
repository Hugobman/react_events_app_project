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
  Skeleton,
  SkeletonText,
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

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "";
    const d = new Date(dateTime);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("nl-NL", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // --- Skeleton UI ---
  if (loading) {
    return (
      <>
        <Heading mb={4}>List of events</Heading>

        <Skeleton height="40px" maxW="420px" mb={4} />

        <Box mb={6}>
          <SkeletonText noOfLines={1} width="220px" mb={2} />
          <Stack gap={2}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height="24px" width="260px" />
            ))}
          </Stack>

          <Stack direction="row" align="center" mt={3} gap={3}>
            <Skeleton height="36px" width="120px" />
            <Skeleton height="18px" width="180px" />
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
          justifyItems={{ base: "center", md: "stretch" }}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <Card.Root
              key={i}
              borderRadius={10}
              width={{ base: "360px", md: "100%" }}
            >
              <Skeleton height="150px" borderTopRadius={10} />
              <Card.Body>
                <Skeleton height="20px" mb={2} />
                <SkeletonText noOfLines={2} spacing="2" />
              </Card.Body>
              <Card.Footer>
                <SkeletonText noOfLines={2} spacing="2" />
              </Card.Footer>
              <Box px={4} pb={4}>
                <Skeleton height="40px" />
              </Box>
            </Card.Root>
          ))}
        </Box>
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
            Clear filter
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
        justifyItems={{ base: "center", md: "stretch" }}
      >
        {filteredEvents.map((event) => {
          const categoryNamesArray = (event.categoryIds ?? [])
            .map((id) => categoryNameById.get(id))
            .filter(Boolean);

          const start = formatDateTime(event.startTime);
          const end = formatDateTime(event.endTime);

          return (
            <Card.Root
              key={event.id}
              borderRadius={10}
              width={{ base: "360px", md: "100%" }}
              overflow="hidden"
            >
              <Image
                src={event.image}
                alt={event.title ?? "Event image"}
                borderTopRadius={10}
                maxH="150px"
                objectFit="cover"
              />

              <Card.Body>
                <Card.Title>{event.title}</Card.Title>
                <Card.Description>{event.description}</Card.Description>
              </Card.Body>

              <Card.Footer>
                <Text>
                  {start && end ? `${start} - ${end}` : ""}
                  <br />
                  Categories: {categoryNamesArray.join(" - ")}
                </Text>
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