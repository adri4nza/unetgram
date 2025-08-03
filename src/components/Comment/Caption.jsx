import { Avatar, Flex, Text, SkeletonCircle, Skeleton } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { timeAgo } from "../../utils/timeAgo";
import useUserProfileStore from "../../store/userProfileStore";
import { renderTextWithMentions } from "../Common/RenderWithMentions";

const Caption = ({ post }) => {
	// Si post.userProfile existe, úsalo; si no, usa el store (para compatibilidad)
	const userProfile = post.userProfile || useUserProfileStore((state) => state.userProfile);

	if (!userProfile) {
		// Puedes mostrar un loader, un fallback, o simplemente null
		return (
			<Flex gap={4} alignItems="center">
				<SkeletonCircle size="8" />
				<Flex direction="column" gap={1}>
					<Skeleton height="12px" width="80px" />
					<Skeleton height="10px" width="120px" />
				</Flex>
			</Flex>
		);
	}

	return (
		<Flex gap={4}>
			<Link to={`/${userProfile.username}`}>
				<Avatar src={userProfile.profilePicURL} size={"sm"} />
			</Link>
			<Flex direction={"column"}>
				<Flex gap={2} alignItems={"center"}>
					<Link to={`/${userProfile.username}`}>
						<Text fontWeight={"bold"} fontSize={12}>
							{userProfile.username}
						</Text>
					</Link>
					<Text fontSize={14}>{renderTextWithMentions(post.caption)}</Text>
				</Flex>
				<Text fontSize={12} color={"gray"}>
					{timeAgo(post.createdAt)}
				</Text>
			</Flex>
		</Flex>
	);
};

export default Caption;
