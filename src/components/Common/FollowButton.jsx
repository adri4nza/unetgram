import { Button } from "@chakra-ui/react";
import { useState } from "react";
import useAuthStore from "../../store/authStore";
import { createFollowNotification } from "../../utils/notificationService";

/**
 * Botón reutilizable para seguir/dejar de seguir a un usuario, con notificación.
 * @param {Object} props
 * @param {Object} props.targetUser - Usuario a seguir (debe tener uid y username)
 * @param {boolean} props.isFollowing - Si el usuario actual ya sigue al target
 * @param {function} props.onFollow - Callback para seguir
 * @param {function} props.onUnfollow - Callback para dejar de seguir
 * @param {boolean} [props.isLoading] - Si está cargando
 */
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
        // Notificar solo si no es self-follow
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
      bg={isFollowing ? "transparent" : "blue.500"}
      color={isFollowing ? "follow_unfollow" : "white"}
      _hover={isFollowing ? { color: "follow_unfollow_hover" } : { bg: "blue.600" }}
      fontWeight="bold"
      isLoading={isLoading || loading}
      onClick={handleClick}
    >
      {isFollowing ? "Dejar de seguir" : "Seguir"}
    </Button>
  );
};

export default FollowButton;
