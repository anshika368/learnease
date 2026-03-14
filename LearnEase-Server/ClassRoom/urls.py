from django.urls import path

from ClassRoom.views import CreateClassRoom, GetTopics, GetClassRoom, GetHistory, FindClassRoom

urlpatterns = [
    path('create/', CreateClassRoom.as_view(), name='CreateClassRoom'),
    path('find/', FindClassRoom.as_view(), name='FindClassRoom'),
    path('<int:classroom_id>/', GetClassRoom.as_view(), name='GetClassRoom'),
    path('topics/<int:classroom_id>/', GetTopics.as_view(), name='GetTopics'),
    path('history/', GetHistory.as_view(), name='GetHistory'),
]
