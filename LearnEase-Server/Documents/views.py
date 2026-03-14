from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.generics import CreateAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated

from ClassRoom.models import ClassRoom, Participants
from Documents.models import Document
from Documents.serializer import DocumentSerializer


class DocumentCreateAPIView(CreateAPIView, ListAPIView):
    serializer_class = DocumentSerializer
    queryset = Document.objects.all()
    permission_classes = [IsAuthenticated]

    def get_room(self):
        classroom_id = self.kwargs.get('room_id')
        classroom = ClassRoom.objects.filter(id=classroom_id).first()

        if not classroom:
            raise NotFound('Classroom not found')

        is_participant = Participants.objects.filter(room=classroom, user=self.request.user).exists()
        if not is_participant:
            raise PermissionDenied('You are not a participant in this classroom')

        return classroom

    def perform_create(self, serializer):
        serializer.save(room=self.get_room())

    def get_queryset(self):
        classroom = self.get_room()
        return Document.objects.filter(room=classroom)
