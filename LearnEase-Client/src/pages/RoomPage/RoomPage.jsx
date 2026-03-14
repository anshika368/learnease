import {NavBar} from "../../components/";
import {Outlet, useNavigate, useParams} from "react-router-dom";
import {useDispatch, useSelector} from "react-redux";
import {useContext, useEffect} from "react";
import {joinClassRoom, leaveClassRoom} from "../../redux/classRoomSlice/classRoomSlice.js";
import {getClassRoomData} from "../../service/api/classRoom.js";
import {whiteboardCtx} from "../../store/whiteboardData.jsx";
import {SocketsProvider} from "../../service/sockets/SocketsProvider.jsx";
import {ClassRoomBody} from "../../components/RoomPage/RoomBody/RoomBody.jsx";
import {clearWhiteboardData} from "../../redux/whiteboardSlice/whiteboardSlice.js";


export const RoomPage = () => {
    const classRoom = useSelector(state => state.classRoom.classRoom);
    const user = useSelector(state => state.auth.user);
    const dispatcher = useDispatch()
    const {roomId} = useParams();
    const whiteboardData = useContext(whiteboardCtx)
    const navigate = useNavigate();

    useEffect(() => {
        if (!(classRoom && (String(classRoom.id) === roomId))) {
            getClassRoomData({roomId}).then((classRoom) => {
                if (classRoom){
                    if (classRoom.lecturer.id === user.id){
                        classRoom.isLecturer = true;
                        classRoom.lecturer.isActive = true;
                    }
                    else {
                        // Mark the current user active in the students list.
                        let foundSelf = false;
                        classRoom.students = classRoom.students.map(student => {
                            if (student.id === user.id){
                                student.isActive = true;
                                foundSelf = true;
                            }
                            return student;
                        })
                        // If this is the first join, the student may not be in the
                        // list yet (DB write happens via WebSocket). The WebSocket
                        // join_student event (now received by the joining user too,
                        // after the group_add/group_send ordering fix) will add them.
                        // Nothing extra needed here.
                        void foundSelf;
                    }
                }
                dispatcher(joinClassRoom(classRoom));
            }).catch(() => {
                navigate('/', {replace: true});
            })
        }
        if (classRoom) document.title = classRoom.title;
        return () => {
            dispatcher(leaveClassRoom());
            dispatcher(clearWhiteboardData())
            whiteboardData.current = null;
            document.title = 'LearnEase';
        }

    }, []);


    return (
        <SocketsProvider>
            <section className={'h-screen w-screen flex flex-col bg-primary dark:bg-dark-primary'}>
                <NavBar navLinks={true}/>
                <ClassRoomBody>
                    <Outlet/>
                </ClassRoomBody>
            </section>
        </SocketsProvider>
    )
}