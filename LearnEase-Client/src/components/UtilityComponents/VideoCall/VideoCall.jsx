import {useCallback, useContext, useEffect, useMemo, useRef} from "react";
import {useSelector} from "react-redux";
import {videoCallContext} from "../../../service/sockets/VideoCallSocket.jsx";
import ConnectionAnimation from '../../../assets/loading-images/connecting.gif';
import {resolveMediaUrl} from "../../../service/api/media.js";

// eslint-disable-next-line react/prop-types
export const VideoCall = ({name, width, height, isLecturer, userId, className = '', settings, profilePicture}) => {
    const user = useSelector(state => state.auth.user);
    const videoRef = useRef(null);
    const {videoConnections, localStream, connectedUsers, gotLocalStream} = useContext(videoCallContext);

    const connected = useMemo(() => connectedUsers.has(userId), [connectedUsers, userId]);
    const isSelf = useMemo(() => user.id === userId, [user, userId]);
    const videoAttached = useRef(false);
    const mediaStream = useRef(null);

    const videoStatus = useMemo(() => {
        if (!settings) return false
        // eslint-disable-next-line react/prop-types
        if (!settings.video.permission) return false
        // eslint-disable-next-line react/prop-types
        if (!settings.video.enabled) return false
        return true
        // eslint-disable-next-line react/prop-types
    }, [settings]);

    const videoRefCallback = useCallback((node) => {
        videoRef.current = node;
        if (node && !videoAttached.current) {
            if (isSelf && gotLocalStream) {
                node.srcObject = localStream.current;
                videoAttached.current = true;
            } else if (!isSelf && connected) {
                const conn = videoConnections.current.get(userId);
                if (conn) {
                    mediaStream.current = conn.remoteStream;
                    node.srcObject = mediaStream.current;
                    videoAttached.current = true;
                }
            }
        }
    }, [isSelf, gotLocalStream, connected, localStream, userId, videoConnections]);

    const showVideo = videoStatus && (isSelf ? true : connected);
    const showLoading = !connected && !isSelf;
    const profileImageUrl = useMemo(() => resolveMediaUrl(profilePicture), [profilePicture]);

    useEffect(() => {
        if (!showVideo) {
            videoAttached.current = false;
        }
    }, [showVideo]);

    useEffect(() => {
        if (showVideo && !videoAttached.current && videoRef.current) {
            if (isSelf && gotLocalStream) {
                videoRef.current.srcObject = localStream.current;
                videoAttached.current = true;
            } else if (!isSelf && connected) {
                const conn = videoConnections.current.get(userId);
                if (conn) {
                    mediaStream.current = conn.remoteStream;
                    videoRef.current.srcObject = mediaStream.current;
                    videoAttached.current = true;
                }
            }
        }
    }, [showVideo, connected, gotLocalStream, isSelf, localStream, userId, videoConnections]);

    return (
        <div
            className={`h-full bg-cover bg-center rounded-sm relative w-[${width}] h-[${height}] ${className}`}
        >
            {showLoading && (
                <img
                    className={`absolute object-cover object-center rounded-sm`}
                    style={{height: '100%', width: '100%'}}
                    src={ConnectionAnimation}
                    alt={''}
                />
            )}
            {!showLoading && !showVideo && (
                <div
                    className={`absolute bg-black object-center flex flex-col justify-center items-center gap-3 rounded-sm`}
                    style={{height: '100%', width: '100%'}}
                >
                    {profileImageUrl ? (
                        <img
                            src={profileImageUrl}
                            alt={name}
                            className={'h-20 w-20 rounded-full object-cover border border-gray-600'}
                        />
                    ) : (
                        <div className={'h-20 w-20 rounded-full bg-gray-700 text-white flex items-center justify-center text-2xl font-semibold'}>
                            {name?.[0]?.toUpperCase() || '?'}
                        </div>
                    )}
                    <span className={'text-white font-semibold'}>{isSelf ? 'Camera Off' : name}</span>
                </div>
            )}
            {!showLoading && showVideo && (
                <video
                    className={`absolute object-cover object-center rounded-sm`}
                    muted={isSelf}
                    ref={videoRefCallback}
                    style={{height: '100%', width: '100%'}}
                    autoPlay={true}
                    playsInline={true}
                />
            )}
            <div className={'absolute left-0 top-0 flex flex-row text-sm'}>
                <div className={'rounded-tl-sm bg-logo-yellow px-2 font-semibold'}>
                    {isLecturer ? 'Lecturer' : 'Student'}
                </div>
                <div className={'rounded-br-sm px-2 ' + (!isSelf ? ' bg-accent-color-one' : ` bg-danger-color`)}>
                    {isSelf ? 'You' : name}
                </div>
            </div>
        </div>
    )
}