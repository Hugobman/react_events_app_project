import {
  Heading,
  Text,
  Image,
  Stack,
  Button,
  Input,
  Textarea,
  Checkbox,
  DialogRoot,
  DialogBackdrop,
  DialogPositioner,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogCloseTrigger,
  useDisclosure,
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { toaster } from "../components/ui/toaster";
import { useEvents } from "../EventsContext";

function toDatetimeLocalValue(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function fromDatetimeLocalToIso(localValue) {
  if (!localValue) return null;
  return new Date(localValue).toISOString();
}

function formatDateTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export const EventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  // read from context
  const { events, categories, reload, loading } = useEvents();

  // Find current event from context list
  const event = useMemo(() => {
    return (events ?? []).find((e) => String(e.id) === String(eventId));
  }, [events, eventId]);

  const { open, onOpen, onClose } = useDisclosure();

  const categoryNameById = useMemo(
    () => new Map((categories ?? []).map((c) => [c.id, c.name])),
    [categories]
  );

  const categoryNamesArray = useMemo(() => {
    if (!event) return [];
    return (event.categoryIds ?? [])
      .map((id) => categoryNameById.get(id))
      .filter(Boolean);
  }, [event, categoryNameById]);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      description: "",
      image: "",
      startTime: "",
      endTime: "",
      categoryIds: [],
    },
  });

  // Prefill the form when dialog opens
  useEffect(() => {
    if (!open) return;
    if (!event) return;

    reset({
      title: event.title ?? "",
      description: event.description ?? "",
      image: event.image ?? "",
      startTime: toDatetimeLocalValue(event.startTime),
      endTime: toDatetimeLocalValue(event.endTime),
      categoryIds: (event.categoryIds ?? []).map(String),
    });
  }, [open, event, reset]);

  const onSubmit = async (data) => {
    if (!event) return;

    const payload = {
      title: data.title,
      description: data.description,
      image: data.image,
      startTime: fromDatetimeLocalToIso(data.startTime),
      endTime: fromDatetimeLocalToIso(data.endTime),
      categoryIds: (data.categoryIds ?? []).map(Number),
    };

    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/events/${event.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      toaster.create({
        title: "Update failed",
        description: "Could not update the event. Try again later.",
        type: "error",
      });
      return;
    }

    onClose();

    // refresh global data from context
    await reload();

    toaster.create({
      title: "Event updated",
      description: "Your changes have been saved.",
      type: "success",
    });
  };

  const onDelete = async () => {
    if (!event) return;

    const confirmed = window.confirm("Are you sure you want to delete this event?");
    if (!confirmed) return;

    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/events/${event.id}`,
      { method: "DELETE" }
    );

    if (!res.ok) {
      toaster.create({
        title: "Delete failed",
        description: "Could not delete the event. Try again later.",
        type: "error",
      });
      return;
    }

    // Leave the page immediately
    navigate("/", { replace: true });

    // Show toast after navigation
    toaster.create({
      title: "Event deleted",
      description: "The event has been successfully removed.",
      type: "success",
    });


    reload();
  };

  // Loading / not found states
  if (loading) {
    return (
      <Stack gap={4} maxW="760px" mx="auto" w="100%">
        <Text>Loading event...</Text>
      </Stack>
    );
  }

  if (!event) {
    return (
      <Stack gap={4} maxW="760px" mx="auto" w="100%">
        <Button as={RouterLink} to="/" variant="outline" w="fit-content">
          ← Back to events
        </Button>
        <Heading size="lg">Event not found</Heading>
        <Text>The event you are looking for does not exist (anymore).</Text>
      </Stack>
    );
  }

  return (
    <Stack gap={4} maxW="760px" mx="auto" w="100%">
      <Button as={RouterLink} to="/" variant="outline" w="fit-content">
        ← Back to events
      </Button>

      <Heading>{event.title}</Heading>

      {event.image && <Image src={event.image} alt={event.title} borderRadius={12} />}

      {event.description && <Text>{event.description}</Text>}

      <Text fontWeight="semibold">
        {formatDateTime(event.startTime)} — {formatDateTime(event.endTime)}
      </Text>

      <Text>
        Categories: {categoryNamesArray.length ? categoryNamesArray.join(" - ") : "None"}
      </Text>

      <Stack direction="row" gap={3} w="fit-content">
        <Button colorPalette="teal" onClick={onOpen}>
          Edit event
        </Button>

        <Button colorPalette="red" variant="outline" onClick={onDelete}>
          Delete event
        </Button>
      </Stack>

      {/* Edit overlay */}
      <DialogRoot
        open={open}
        onOpenChange={(e) => {
          if (!e.open) onClose();
        }}
      >
        <DialogBackdrop />
        <DialogPositioner>
          <DialogContent>
            <DialogCloseTrigger />

            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogHeader>Edit event</DialogHeader>

              <DialogBody>
                <Stack gap={3}>
                  <Text fontWeight="semibold">Title</Text>
                  <Input
                    placeholder="Title"
                    {...register("title", { required: "Title is required" })}
                  />
                  {errors.title && <Text color="red.500">{errors.title.message}</Text>}

                  <Text fontWeight="semibold">Description</Text>
                  <Textarea placeholder="Description" {...register("description")} />

                  <Text fontWeight="semibold">Image</Text>
                  <Input placeholder="Image URL" {...register("image")} />

                  <Text fontWeight="semibold">Start time</Text>
                  <Input
                    type="datetime-local"
                    {...register("startTime", { required: "Start time is required" })}
                  />
                  {errors.startTime && <Text color="red.500">{errors.startTime.message}</Text>}

                  <Text fontWeight="semibold">End time</Text>
                  <Input
                    type="datetime-local"
                    {...register("endTime", { required: "End time is required" })}
                  />
                  {errors.endTime && <Text color="red.500">{errors.endTime.message}</Text>}

                  <Text fontWeight="semibold">Categories</Text>

                  <Controller
                    name="categoryIds"
                    control={control}
                    render={({ field }) => {
                      const selected = field.value ?? [];

                      const toggle = (id) => {
                        const idStr = String(id);
                        const next = selected.includes(idStr)
                          ? selected.filter((x) => x !== idStr)
                          : [...selected, idStr];
                        field.onChange(next);
                      };

                      return (
                        <Stack>
                          {(categories ?? []).map((c) => {
                            const isChecked = selected.includes(String(c.id));
                            return (
                              <Checkbox.Root
                                key={c.id}
                                checked={isChecked}
                                onCheckedChange={() => toggle(c.id)}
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
                      );
                    }}
                  />
                </Stack>
              </DialogBody>

              <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" colorPalette="teal" loading={isSubmitting}>
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </DialogPositioner>
      </DialogRoot>
    </Stack>
  );
};
