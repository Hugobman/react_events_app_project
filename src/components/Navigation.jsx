import { Flex, Link } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";

export const Navigation = ({ onAddEvent }) => {
  return (
    <nav>
      <Flex gap={4} align="center">
        <Link as={RouterLink} to="/">
          Events
        </Link>

        <Link as={RouterLink}
          to='/contact'
        >
          Contact
        </Link>

        {/* Actions */}
        <Link cursor="pointer" onClick={onAddEvent}>
          Add Event
        </Link>
      </Flex>
    </nav>
  );
};
