import { Button } from "@chakra-ui/react";
import { useState } from "react";
import useAuthStore from "../../store/authStore";
import { createFollowNotification } from "../../utils/notificationService";

const FollowButton = ({ targetUser, isFollowing, onFollow, onUnfollow, isLoading }) => {
  const [loading, setLoading] = useState(false);
  const authUser = useAuthStore((state) => state.user);

  const handleClick = async () => {
    if (!authUser || !targetUser) return;
    setLoading(true);
    try {
      if (isFollowing) {
        await onUnfollow();
      } else {
        await onFollow();
        if (authUser.uid !== targetUser.uid) {
          await createFollowNotification({
            toUid: targetUser.uid,
            fromUid: authUser.uid,
            fromUsername: authUser.username,
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="xs"
      bg={isFollowing ? "transparent" : "transparent"}
      color="follow_unfollow"
      _hover={{ color: "follow_unfollow_hover" }}
      fontWeight="bold"
      isLoading={isLoading || loading}
      onClick={handleClick}
    >
      {isFollowing ? "Dejar de seguir" : "Seguir"}
    </Button>
  );
};

export default FollowButton;
