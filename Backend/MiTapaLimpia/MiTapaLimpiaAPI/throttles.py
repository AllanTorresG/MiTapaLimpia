from rest_framework.throttling import SimpleRateThrottle


class CreateDepositThrottle(SimpleRateThrottle):
    scope = "create_deposit"

    def get_cache_key(self, request, view):
        if request.method != "POST":
            return None

        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }


class FeedbackThrottle(SimpleRateThrottle):
    scope = "feedback"

    def get_cache_key(self, request, view):
        if request.method != "POST":
            return None

        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }
