const angular = window.angular;

angular.module("medibookAdmin").factory("ApiService", [
  "$http",
  function ($http) {

    const BASE_URL = "http://localhost:5000/api";

    function getHeaders() {
      const token = sessionStorage.getItem("adminToken");

      return {
        "Content-Type": "application/json",
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {})
      };
    }

    return {

      get: function (url) {
        return $http.get(BASE_URL + url, {
          headers: getHeaders()
        });
      },

      post: function (url, data) {
        return $http.post(BASE_URL + url, data, {
          headers: getHeaders()
        });
      },

      put: function (url, data) {
        return $http.put(BASE_URL + url, data, {
          headers: getHeaders()
        });
      },

      patch: function (url, data) {
        return $http.patch(BASE_URL + url, data, {
          headers: getHeaders()
        });
      },

      delete: function (url) {
        return $http.delete(BASE_URL + url, {
          headers: getHeaders()
        });
      }

    };
  }
]);