import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";



actor {
  type DataSource = {
    #nasaPower;
    #openMeteo;
  };

  type WeatherCondition = {
    #sunny;
    #cloudy;
    #rainy;
    #stormy;
    #snowy;
  };

  module WeatherCondition {
    public func toText(condition : WeatherCondition) : Text {
      switch (condition) {
        case (#sunny) { "Sunny" };
        case (#cloudy) { "Cloudy" };
        case (#rainy) { "Rainy" };
        case (#stormy) { "Stormy" };
        case (#snowy) { "Snowy" };
      };
    };

    public func compare(condition1 : WeatherCondition, condition2 : WeatherCondition) : Order.Order {
      Text.compare(
        WeatherCondition.toText(condition1),
        WeatherCondition.toText(condition2),
      );
    };
  };

  type WeatherPrediction = {
    id : Text;
    city : Text;
    latitude : Float;
    longitude : Float;
    temperature : Float;
    condition : WeatherCondition;
    date : Text;
    humidity : Nat;
    windSpeed : Float;
    source : DataSource;
  };

  module WeatherPrediction {
    public func compare(weatherPrediction1 : WeatherPrediction, weatherPrediction2 : WeatherPrediction) : Order.Order {
      Text.compare(weatherPrediction1.city, weatherPrediction2.city);
    };
  };

  let predictions = Map.empty<Text, WeatherPrediction>();

  public shared ({ caller }) func addPrediction(
    id : Text,
    city : Text,
    latitude : Float,
    longitude : Float,
    temperature : Float,
    condition : WeatherCondition,
    date : Text,
    humidity : Nat,
    windSpeed : Float,
    source : DataSource,
  ) : async () {
    if (predictions.containsKey(id)) { Runtime.trap("Prediction with this ID already exists") };
    let prediction : WeatherPrediction = {
      id;
      city;
      latitude;
      longitude;
      temperature;
      condition;
      date;
      humidity;
      windSpeed;
      source;
    };
    predictions.add(id, prediction);
  };

  public query ({ caller }) func getPredictions() : async [WeatherPrediction] {
    predictions.values().toArray().sort();
  };

  public query ({ caller }) func getPredictionById(id : Text) : async WeatherPrediction {
    switch (predictions.get(id)) {
      case (null) { Runtime.trap("Prediction not found") };
      case (?prediction) { prediction };
    };
  };

  public shared ({ caller }) func updatePrediction(
    id : Text,
    city : Text,
    latitude : Float,
    longitude : Float,
    temperature : Float,
    condition : WeatherCondition,
    date : Text,
    humidity : Nat,
    windSpeed : Float,
    source : DataSource,
  ) : async () {
    if (not predictions.containsKey(id)) { Runtime.trap("Prediction not found") };
    let updatedPrediction : WeatherPrediction = {
      id;
      city;
      latitude;
      longitude;
      temperature;
      condition;
      date;
      humidity;
      windSpeed;
      source;
    };
    predictions.add(id, updatedPrediction);
  };

  public shared ({ caller }) func deletePrediction(id : Text) : async () {
    if (not predictions.containsKey(id)) { Runtime.trap("Prediction not found") };
    predictions.remove(id);
  };

  public shared ({ caller }) func fetchAndStorePrediction(city : Text, latitude : Float, longitude : Float, dataSource : DataSource) : async Text {
    let id = city # "-" # debug_show (latitude) # "-" # debug_show (longitude) # "-" # debug_show (dataSource);

    let temperature = 20.0;
    let condition : WeatherCondition = #sunny;
    let date = "2023-12-01";
    let humidity : Nat = 50;
    let windSpeed = 3.0;

    let prediction : WeatherPrediction = {
      id;
      city;
      latitude;
      longitude;
      temperature;
      condition;
      date;
      humidity;
      windSpeed;
      source = dataSource;
    };

    predictions.add(id, prediction);
    id;
  };
};
