import { Box, Heading, VStack, Text } from "@chakra-ui/react";

const NotificationsPage = () => {
  // Aquí luego se cargarán las notificaciones desde Firestore
  return (
    <Box maxW="600px" mx="auto" mt={8} p={4} bg="card" borderRadius={8} border="1px solid" borderColor="border">
      <Heading size="md" mb={4}>Notificaciones</Heading>
      <VStack align="start" spacing={4}>
        <Text color="gray.400">No tienes notificaciones por ahora.</Text>
      </VStack>
    </Box>
  );
};

export default NotificationsPage;
