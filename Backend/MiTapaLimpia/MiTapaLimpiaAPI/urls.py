from django.urls import path
from .views import TrashDepositView, NeighbourhoodsView, nearby_containers, verify_Container_View, report_location_view, report_damage_view, truck_sighting_view, truck_sighting_summary, feedback_view

urlpatterns = [
    path('trash-deposits', TrashDepositView, name = 'trash-deposits-list'),
    path('neighbourhoods', NeighbourhoodsView.as_view()),
    path('containers/nearby/', nearby_containers),
    path('verify-container/', verify_Container_View),
    path('report-container/', report_location_view),
    path('report-damage/', report_damage_view),
    path('truck-sightings/summary/', truck_sighting_summary, name = 'truck-sightings-summary'),
    path('truck-sightings/', truck_sighting_view, name = 'truck-sightings-create'),
    path('truck-sightings', truck_sighting_view, name = 'truck-sightings-create-no-slash'),
    path('feedback/', feedback_view, name = 'feedback-create'),

]