import { Box, Heading, VStack, Text } from "@chakra-ui/react";
import { Spinner, HStack, Avatar } from "@chakra-ui/react";
import { Link } from "react-router-dom";

import useNotifications from "../../hooks/useNotifications";

const NotificationsPage = () => {
  const { notifications, isLoading } = useNotifications();
  return (
    <Box maxW="600px" mx="auto" mt={8} p={4} bg="card" borderRadius={8} border="1px solid" borderColor="border">
      <Heading size="md" mb={4}>Notificaciones</Heading>
      <VStack align="start" spacing={4}>
        {isLoading ? (
          <Spinner />
        ) : notifications.length === 0 ? (
          <Text color="gray.400">No tienes notificaciones por ahora.</Text>
        ) : (
          notifications.map((n) => (
            <HStack key={n.id} align="center" spacing={3} w="full">
              <Link to={`/${n.fromUid}`}><Avatar size="sm" /></Link>
              <Box flex={1}>
                {n.type === "mention" ? (
                  <Text fontSize="sm">
                    <Link to={`/${n.fromUid}`} style={{ fontWeight: 600 }}>
                      @{n.fromUid}
                    </Link>{" "}
                    te mencionó en un post.
                  </Text>
                ) : (
                  <Text fontSize="sm">{n.text || "Notificación"}</Text>
                )}
              </Box>
              <Text fontSize="xs" color="gray.400">
                {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString() : ""}
              </Text>
            </HStack>
          ))
        )}
      </VStack>
    </Box>
  );
};

export default NotificationsPage;
