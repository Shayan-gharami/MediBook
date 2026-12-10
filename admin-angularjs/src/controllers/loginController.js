const angular = window.angular;

angular.module("medibookAdmin").controller(
  "LoginController",
  [
    "$scope",
    "$location",
    "ApiService",

    function ($scope, $location, ApiService) {

      $scope.admin = {
        email: "",
        password: ""
      };

      $scope.loading = false;
      $scope.error = "";

      $scope.login = function () {

        if ($scope.loading) return;

        $scope.loading = true;
        $scope.error = "";

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminUser");

        ApiService.post("/auth/login", {
          email: $scope.admin.email,
          password: $scope.admin.password
        })

        .then(function (response) {

          const user = response.data.user;

          if (user.role !== "admin") {
            $scope.error = "Access denied. Admin only.";
            return;
          }

          sessionStorage.setItem(
            "adminToken",
            response.data.token
          );

          sessionStorage.setItem(
            "adminUser",
            JSON.stringify(user)
          );

          $location.path("/dashboard");

        })

        .catch(function (error) {

          $scope.error =
            error.data?.message ||
            "Login failed. Please try again.";

        })

        .finally(function () {
          $scope.loading = false;
          $scope.admin.password = "";
        });
      };
    }
  ]
);