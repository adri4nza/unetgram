import { Box, Heading, VStack, Text } from "@chakra-ui/react";
import { Spinner, HStack, Avatar } from "@chakra-ui/react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import useNotifications from "../../hooks/useNotifications";
import ProfilePost from "../../components/Profile/ProfilePost";
import useGetPostWithUser from "../../hooks/useGetPostWithUser";

const NotificationsPage = () => {
  const { notifications, isLoading } = useNotifications();
  const [selectedPostId, setSelectedPostId] = useState(null);
  const { post, userProfile } = useGetPostWithUser(selectedPostId);
  const handleNotificationClick = (n) => {
    if (n.postId) {
      setSelectedPostId(n.postId);
    }
  };
  const handleCloseModal = () => setSelectedPostId(null);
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
            <HStack key={n.id} align="center" spacing={3} w="full" onClick={() => handleNotificationClick(n)} cursor={n.postId ? "pointer" : "default"} _hover={n.postId ? { bg: "whiteAlpha.100" } : {}}>
              <Link to={`/${n.fromUsername}`} onClick={e => e.stopPropagation()}><Avatar size="sm" /></Link>
              <Box flex={1}>
                {n.type === "mention" ? (
                  <Text fontSize="sm">
                    <Link to={`/${n.fromUsername}`} onClick={e => e.stopPropagation()} style={{ fontWeight: 600 }}>
                      @{n.fromUsername}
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
      {/* Modal de post */}
      {selectedPostId && post && userProfile && (
        <ProfilePost post={{ ...post, userProfile }} isOpen={true} onClose={handleCloseModal} />
      )}
      {/* Puedes agregar un loader si isPostLoading */}
    </Box>
  );
};

export default NotificationsPage;
