const angular = window.angular;

angular.module("medibookAdmin").controller(
  "DoctorController",
  [
    "$scope",
    "$location",
    "ApiService",
    "admin",

    function ($scope, $location, ApiService, admin) {

      $scope.admin = admin;
      $scope.doctors = [];
      $scope.search = "";

      $scope.loading = false;
      $scope.saving = false;
      $scope.error = "";
      $scope.success = "";

      $scope.showForm = false;
      $scope.editMode = false;
      $scope.selectedId = null;

      // Doctor form
      function emptyForm() {
        return {
          name: "",
          specialty: "",
          experience: 0,
          fee: 0,
          available: true,
          description: ""
        };
      }

      $scope.doctorForm = emptyForm();

      // Handle API errors
      function handleError(error, message) {

        if (error.status === 401 || error.status === 403) {
          $scope.logout();
          return;
        }

        $scope.error = error.data?.message || message;
      }

      // Fetch all doctors
      $scope.loadDoctors = function () {

        $scope.loading = true;
        $scope.error = "";

        return ApiService.get("/doctors")

          .then(function (response) {
            $scope.doctors = response.data;
          })

          .catch(function (error) {
            handleError(error, "Failed to load doctors.");
          })

          .finally(function () {
            $scope.loading = false;
          });
      };

      // Open Add Doctor form
      $scope.openAddForm = function () {

        $scope.doctorForm = emptyForm();

        $scope.editMode = false;
        $scope.selectedId = null;
        $scope.showForm = true;

        $scope.error = "";
        $scope.success = "";
      };

      // Open Edit Doctor form
      $scope.editDoctor = function (doctor) {

        $scope.doctorForm = {
          name: doctor.name,
          specialty: doctor.specialty,
          experience: doctor.experience,
          fee: doctor.fee,
          available: doctor.available,
          description: doctor.description || ""
        };

        $scope.selectedId = doctor._id;
        $scope.editMode = true;
        $scope.showForm = true;

        $scope.error = "";
        $scope.success = "";
      };

      // Close form
      $scope.closeForm = function () {

        if ($scope.saving) return;

        $scope.showForm = false;
        $scope.editMode = false;
        $scope.selectedId = null;
        $scope.doctorForm = emptyForm();
      };

      // Add or update doctor
      $scope.saveDoctor = function () {

        if ($scope.saving) return;

        $scope.saving = true;
        $scope.error = "";
        $scope.success = "";

        const data = angular.copy($scope.doctorForm);

        const request = $scope.editMode
          ? ApiService.put(
              "/doctors/" + $scope.selectedId,
              data
            )
          : ApiService.post("/doctors", data);

        request

          .then(function (response) {

            $scope.success = response.data.message;

            $scope.showForm = false;
            $scope.editMode = false;
            $scope.selectedId = null;
            $scope.doctorForm = emptyForm();

            return $scope.loadDoctors();
          })

          .catch(function (error) {
            handleError(error, "Failed to save doctor.");
          })

          .finally(function () {
            $scope.saving = false;
          });
      };

      // Delete doctor
      $scope.deleteDoctor = function (doctor) {

        if ($scope.saving) return;

        const confirmed = window.confirm(
          "Are you sure you want to delete " +
          doctor.name + "?"
        );

        if (!confirmed) return;

        $scope.saving = true;
        $scope.error = "";
        $scope.success = "";

        ApiService.delete("/doctors/" + doctor._id)

          .then(function (response) {

            $scope.success = response.data.message;

            return $scope.loadDoctors();
          })

          .catch(function (error) {
            handleError(error, "Failed to delete doctor.");
          })

          .finally(function () {
            $scope.saving = false;
          });
      };

      // Change doctor availability
      $scope.toggleAvailability = function (doctor) {

        if ($scope.saving) return;

        $scope.saving = true;
        $scope.error = "";
        $scope.success = "";

        ApiService.put("/doctors/" + doctor._id, {
          available: !doctor.available
        })

          .then(function (response) {

            $scope.success = "Availability updated successfully.";

            return $scope.loadDoctors();
          })

          .catch(function (error) {
            handleError(error, "Failed to update availability.");
          })

          .finally(function () {
            $scope.saving = false;
          });
      };

      // Admin logout
      $scope.logout = function () {

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminUser");

        $location.path("/login").replace();
      };

      // Load doctors when page opens
      $scope.loadDoctors();
    }
  ]
);