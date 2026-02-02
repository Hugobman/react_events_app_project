import { Outlet, useRevalidator } from "react-router-dom";
import { Box, useDisclosure } from "@chakra-ui/react";
import { Navigation } from "./Navigation";
import { AddEventDrawer } from "./AddEventDrawer";
import { AppToaster } from "./ui/toaster";

export const Root = () => {
  const { open, onOpen, onClose } = useDisclosure();
  const revalidator = useRevalidator();

  return (
    <Box p={4}>
      <Navigation onAddEvent={onOpen} />

      <Box mt={4}>
        <Outlet />
      </Box>

      <AddEventDrawer
        isOpen={open}
        onClose={onClose}
        onCreated={() => revalidator.revalidate()}
      />

      <AppToaster />
    </Box>
  );
};
