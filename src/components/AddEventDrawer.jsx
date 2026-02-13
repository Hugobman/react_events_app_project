import {
  DrawerRoot,
  DrawerBackdrop,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerCloseTrigger,
  DrawerPositioner,
  Button,
  Input,
  Textarea,
  Stack,
  Checkbox,
  Text,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toaster } from "../components/ui/toaster";
import { useEvents } from "../EventsContext";
import { useNavigate } from "react-router-dom";

export const AddEventDrawer = ({ isOpen, onClose, onCreated }) => {
  const [categories, setCategories] = useState([]);
  const { reload } = useEvents();
  const navigate = useNavigate();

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
      categoryIds: [], // stored as strings in form state
    },
  });

  async function fetchCategories() {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/categories`
      );
      if (!response.ok) throw new Error("Failed to load categories");
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    if (isOpen) fetchCategories();
  }, [isOpen]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      categoryIds: (data.categoryIds ?? []).map(Number),
    };

    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/events`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      toaster.create({
        title: "Create failed",
        description: "Could not create the event. Try again later.",
        type: "error",
      });
      return;
    }

    const createdEvent = await res.json();

    toaster.create({
      title: "Event created",
      description: "Your event has been successfully added.",
      type: "success",
    });

    reset();
    onClose();

    await reload();

    // Navigate straight to the newly created event detail page
    navigate(`/event/${createdEvent.id}`);

    onCreated?.();
  };

  return (
    <DrawerRoot
      open={isOpen}
      onOpenChange={(e) => {
        if (!e.open) onClose();
      }}
      placement="end"
    >
      <DrawerBackdrop />

      <DrawerPositioner>
        <DrawerContent>
          <DrawerCloseTrigger />

          <form onSubmit={handleSubmit(onSubmit)}>
            <DrawerHeader>Add new event</DrawerHeader>

            <DrawerBody>
              <Stack gap={3}>
                <Text fontWeight="semibold">Title</Text>
                <Input
                  placeholder="Title"
                  {...register("title", { required: "Title is required" })}
                />
                {errors.title && (
                  <Text color="red.500">{errors.title.message}</Text>
                )}

                <Text fontWeight="semibold">Description</Text>
                <Textarea placeholder="Description" {...register("description")} />

                <Text fontWeight="semibold">Image</Text>
                <Input placeholder="Image URL" {...register("image")} />

                <Text fontWeight="semibold">Start time</Text>
                <Input
                  type="datetime-local"
                  {...register("startTime", {
                    required: "Start time is required",
                  })}
                />
                {errors.startTime && (
                  <Text color="red.500">{errors.startTime.message}</Text>
                )}

                <Text fontWeight="semibold">End time</Text>
                <Input
                  type="datetime-local"
                  {...register("endTime", {
                    required: "End time is required",
                  })}
                />
                {errors.endTime && (
                  <Text color="red.500">{errors.endTime.message}</Text>
                )}

                <Text fontWeight="semibold">Categories</Text>

                <Controller
                  name="categoryIds"
                  control={control}
                  render={({ field }) => {
                    const selected = field.value ?? []; // strings

                    const toggle = (id) => {
                      const idStr = String(id);
                      const next = selected.includes(idStr)
                        ? selected.filter((x) => x !== idStr)
                        : [...selected, idStr];
                      field.onChange(next);
                    };

                    return (
                      <Stack>
                        {categories.map((c) => {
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
            </DrawerBody>

            <DrawerFooter>
              <Button variant="ghost" onClick={onClose} type="button">
                Cancel
              </Button>
              <Button type="submit" colorPalette="teal" loading={isSubmitting}>
                Create
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </DrawerPositioner>
    </DrawerRoot>
  );
};