from django.urls import path
from .views import TrashDepositView, NeighbourhoodsView, nearby_containers, verify_Container_View, report_location_view, report_damage_view

urlpatterns = [
    path('trash-deposits', TrashDepositView, name = 'trash-deposits-list'),
    path('neighbourhoods', NeighbourhoodsView.as_view()),
    path('containers/nearby/', nearby_containers),
    path('verify-container/', verify_Container_View),
    path('report-container/', report_location_view),
    path('report-damage/', report_damage_view)

]