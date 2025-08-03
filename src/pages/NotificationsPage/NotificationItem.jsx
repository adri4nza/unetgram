import { HStack, Avatar, Box, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { timeAgo } from "../../utils/timeAgo";

/**
 * Componente para renderizar una notificación individual.
 * @param {object} props
 * @param {object} props.notification - Objeto de notificación.
 * @param {object} props.userProfile - Perfil del usuario que genera la notificación.
 * @param {function} [props.onClick] - Callback al hacer click (usado para abrir modal de post).
 */
const NotificationItem = ({ notification, userProfile, onClick }) => {
  const { id, type, fromUsername, text, createdAt, postId } = notification;
  return (
    <HStack
      key={id}
      align="center"
      spacing={3}
      w="full"
      onClick={() => onClick && onClick(notification)}
      cursor={postId ? "pointer" : "default"}
      _hover={postId ? { bg: "whiteAlpha.100" } : {}}
      role="listitem"
      aria-label={`Notificación de ${fromUsername}`}
    >
      <Link to={`/${fromUsername}`} onClick={e => e.stopPropagation()} tabIndex={0} aria-label={`Perfil de @${fromUsername}`}>
        <Avatar size="sm" src={userProfile?.profilePicURL} name={fromUsername} />
      </Link>
      <Box flex={1}>
        {type === "mention" ? (
          <Text fontSize="sm">
            <Link to={`/${fromUsername}`} onClick={e => e.stopPropagation()} style={{ fontWeight: 600 }}>
              @{fromUsername}
            </Link>{" "}
            te mencionó en un post.
          </Text>
        ) : type === "comment" ? (
          <Text fontSize="sm">
            <Link to={`/${fromUsername}`} onClick={e => e.stopPropagation()} style={{ fontWeight: 600 }}>
              @{fromUsername}
            </Link>{" "}
            te comentó: <span style={{ color: '#aaa' }}>&quot;{text}&quot;</span>
          </Text>
        ) : type === "follow" ? (
          <Text fontSize="sm">
            <Link to={`/${fromUsername}`} onClick={e => e.stopPropagation()} style={{ fontWeight: 600 }}>
              @{fromUsername}
            </Link>{" "}
            te siguió.
          </Text>
        ) : (
          <Text fontSize="sm">{text || "Notificación"}</Text>
        )}
      </Box>
      <Text fontSize="xs" color="gray.400">
        {createdAt?.toDate ? timeAgo(createdAt.toDate()) : ""}
      </Text>
    </HStack>
  );
};

NotificationItem.propTypes = {
  notification: PropTypes.object.isRequired,
  userProfile: PropTypes.object,
  onClick: PropTypes.func,
};

export default NotificationItem;
