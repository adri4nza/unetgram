import { Box, Heading, VStack, Text } from "@chakra-ui/react";
import { Spinner } from "@chakra-ui/react";
import { useState, useMemo } from "react";

import useNotifications from "../../hooks/useNotifications";
import ProfilePost from "../../components/Profile/ProfilePost";
import useGetPostWithUser from "../../hooks/useGetPostWithUser";
import { Spinner as Loader } from "@chakra-ui/react";
import useGetUserProfilesByIds from "../../hooks/useGetUserProfilesByIds";
import NotificationItem from "./NotificationItem";

const NotificationsPage = () => {
  const { notifications, isLoading } = useNotifications();
  const [selectedPostId, setSelectedPostId] = useState(null);
  const { post, userProfile, isLoading: isPostLoading } = useGetPostWithUser(selectedPostId);
  const handleNotificationClick = (n) => {
    if (n.postId) {
      setSelectedPostId(n.postId);
    }
  };
  const handleCloseModal = () => setSelectedPostId(null);
  const fromUids = useMemo(
    () => Array.from(new Set(notifications.map(n => n.fromUid))).filter(Boolean),
    [notifications]
  );
  const { profiles: userProfilesMap } = useGetUserProfilesByIds(fromUids);
  return (
    <Box maxW="600px" mx="auto" mt={8} p={4} bg="card" borderRadius={8} border="1px solid" borderColor="border">
      <Heading size="md" mb={4}>Notificaciones</Heading>
      <VStack align="start" spacing={4}>
        {isLoading ? (
          <Spinner />
        ) : notifications.length === 0 ? (
          <Text color="gray.400">No tienes notificaciones por ahora.</Text>
        ) : (
          notifications.map((n) => {
            const userProfile = userProfilesMap[n.fromUid];
            return (
              <NotificationItem
                key={n.id}
                notification={n}
                userProfile={userProfile}
                onClick={handleNotificationClick}
              />
            );
          })
        )}
      </VStack>
      {/* Modal de post */}
      {selectedPostId && isPostLoading && (
        <Box position="fixed" top={0} left={0} w="100vw" h="100vh" display="flex" alignItems="center" justifyContent="center" zIndex={2000} bg="blackAlpha.600">
          <Loader size="xl" color="primary.500" thickness="4px" />
        </Box>
      )}
      {selectedPostId && !isPostLoading && post && userProfile && (
        <ProfilePost post={{ ...post, userProfile }} isOpen={true} onClose={handleCloseModal} />
      )}
      {selectedPostId && isPostLoading && (
        <Box position="fixed" top={0} left={0} w="100vw" h="100vh" display="flex" alignItems="center" justifyContent="center" zIndex={2000} bg="blackAlpha.600">
          <Loader size="xl" color="primary.500" thickness="4px" />
        </Box>
      )}
    </Box>
  );
};

export default NotificationsPage;
