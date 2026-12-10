const angular = window.angular;

angular.module("medibookAdmin").controller(
  "DashboardController",
  [
    "$scope",
    "$location",
    "$q",
    "ApiService",
    "admin",

    function ($scope, $location, $q, ApiService, admin) {

      $scope.admin = admin;

      $scope.loading = true;
      $scope.error = "";

      $scope.stats = {
        totalDoctors: 0,
        availableDoctors: 0,
        totalAppointments: 0,
        confirmedAppointments: 0
      };

      // Fetch dashboard statistics
      $scope.loadDashboard = function () {

        $scope.loading = true;
        $scope.error = "";

        $q.all([
          ApiService.get("/doctors"),
          ApiService.get("/appointments")
        ])

        .then(function (responses) {

          const doctors = responses[0].data;
          const appointments = responses[1].data;

          $scope.stats.totalDoctors = doctors.length;

          $scope.stats.availableDoctors =
            doctors.filter(function (doctor) {
              return doctor.available === true;
            }).length;

          $scope.stats.totalAppointments =
            appointments.length;

          $scope.stats.confirmedAppointments =
            appointments.filter(function (appointment) {
              return appointment.status === "Confirmed";
            }).length;

        })

        .catch(function (error) {

          if (error.status === 401 || error.status === 403) {
            $scope.logout();
            return;
          }

          $scope.error =
            error.data?.message ||
            "Failed to load dashboard statistics.";

        })

        .finally(function () {
          $scope.loading = false;
        });
      };

      // Admin logout
      $scope.logout = function () {

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminUser");

        $location.path("/login").replace();
      };

      // Load statistics when dashboard opens
      $scope.loadDashboard();
    }
  ]
);