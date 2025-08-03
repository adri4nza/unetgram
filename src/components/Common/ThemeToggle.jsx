import { Flex, Box, useColorMode } from "@chakra-ui/react";
import { FaMoon, FaSun } from "react-icons/fa";

const ThemeToggle = ({ placement = "center", ...props }) => {
  const { colorMode, toggleColorMode } = useColorMode();
  return (
    <Flex
      alignItems="center"
      justifyContent={placement}
      gap={2}
      cursor="pointer"
      p={2}
      borderRadius={6}
      _hover={{ bg: "hover" }}
      onClick={toggleColorMode}
      {...props}
    >
      {colorMode === "light" ? (
        <FaMoon size={20} color="#333" />
      ) : (
        <FaSun size={20} color="#FFF" />
      )}
      <Box display={{ base: "none", md: "block" }} fontSize={14}>
        {colorMode === "light" ? "Modo Oscuro" : "Modo Claro"}
      </Box>
    </Flex>
  );
};

export default ThemeToggle;
