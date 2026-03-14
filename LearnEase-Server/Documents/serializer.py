from rest_framework.serializers import ModelSerializer

from Documents.models import Document


class DocumentSerializer(ModelSerializer):

    class Meta:
        model = Document
        fields = ('id', 'docfile', 'title')

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        request = self.context.get('request')

        if request and representation.get('docfile'):
            representation['docfile'] = request.build_absolute_uri(representation['docfile'])

        return representation

    # def create(self, validated_data):
    #     validated_data['room_id'] = self.context['view'].kwargs['room_id']
    #     return super().create(validated_data)
