import * as RestaurantValidation from '../controllers/validation/RestaurantValidation.js'
import RestaurantController from '../controllers/RestaurantController.js'
import ProductController from '../controllers/ProductController.js'
import OrderController from '../controllers/OrderController.js'
import { isLoggedIn, hasRole } from '../middlewares/AuthMiddleware.js'
import { handleValidation } from '../middlewares/ValidationHandlingMiddleware.js'
import { checkEntityExists } from '../middlewares/EntityMiddleware.js'
import * as RestaurantMiddleware from '../middlewares/RestaurantMiddleware.js'
import { handleFilesUpload } from '../middlewares/FileHandlerMiddleware.js'
import { Restaurant } from '../models/models.js'

// LAS VALIDACIONES ESTAN EN LA RUTA --> src/controllers/validation/RestaurantValidation.js
// LOS MIDDLEWARES ESTAN EN LA RUTA --> src/middlewares/RestaurantMiddleware.js

const loadFileRoutes = function (app) { 
  app.route('/restaurants') // ESTA RUTA SIRVE PARA OBTENER TODOS LOS RESTAURANTES O PARA CREAR UN NUEVO RESTAURANTE, DEPENDE DEL METODO HTTP QUE SE USE (GET O POST)
    .get( // DEL GET SE ENCARGA EL INDEX (EL CONTROLADOR)
      RestaurantController.index)
    .post( // DEL POST SE ENCARGA EL CREATE (EL CONTROLADOR) PERO ANTES PASA POR MIDDLEWARES, QUE SON COMO CHECKERS
      isLoggedIn,
      hasRole('owner'), // SOLO LOS USUARIOS CON ROL DE OWNER PUEDEN CREAR RESTAURANTES
      handleFilesUpload(['logo', 'heroImage'], process.env.RESTAURANTS_FOLDER), // ESTO ES PARA MANEJAR LA SUBIDA DE ARCHIVOS
      RestaurantValidation.create, // REGLAS DE VALIDACION YA DEFINIDAS EN EL RESTAURANTVALIDATION.JS. SON SIMPLES NORMAS
      handleValidation, // TRABAJA CON LO DE ARRIBA, PERO SI HAY UN ERROR DE VALIDACION, LO MANEJA Y DEVUELVE UN ERROR 400 CON LOS ERRORES DE VALIDACION
      RestaurantController.create) // LLAMA AL FIN AL CONTROLADOR PARA CREAR EL RESTAURANTE Y GUARDARLO REALMENTE

  app.route('/restaurants/:restaurantId') // ESTA RUTA, A DIFERENCIA DE LA OTRA, PUEDE BUSCAR UN RESTAURANTE EN PARTICULAR
    .get(
      checkEntityExists(Restaurant, 'restaurantId'), // UN MIDDLEWARE PARA VER SI EL RESTAURANTE EXISTE, SI NO EXISTE DEVUELVE UN ERROR 404
      RestaurantController.show)
    .put( // EL PUT ES PARA ACTUALIZAR 
      isLoggedIn,
      hasRole('owner'),
      checkEntityExists(Restaurant, 'restaurantId'), // RESTAURANT ES EL MODELO Y RESTAURANTID ES EL PARAMETRO QUE SE USA EN LA RUTA
                                                     // ES UN MIDDLEWARE GENERICO QUE SE PUEDE USAR PARA CUALQUIER MODELO
                                                     // SIEMPRE QUE ACTUALICEMOS UN ID EN ESPECIFICO, HAY QUE VER SI ESE ID EXISTE EN LA BASE DE DATOS
      RestaurantMiddleware.checkRestaurantOwnership, // ES UN MIDLLEWARE ESPECIFICO PARA RESTAURANTES
      handleFilesUpload(['logo', 'heroImage'], process.env.RESTAURANTS_FOLDER),
      RestaurantValidation.update, // SIGUE SIENDO UN MIDDLEWARE 
      handleValidation,
      RestaurantController.update)
    .delete(
      isLoggedIn, // TIENES QUE ESTAR LOGUEADO PARA ELIMINAR UN RESTAURANTE
      hasRole('owner'), // SOLO PUEDES HACER ESTO SI ERES EL PROPIETARIO
      checkEntityExists(Restaurant, 'restaurantId'), // SI EXITE ENTONCES PASA AL SIGUIENTE MIDDLEWARE, SI NO EXISTE DEVUELVE UN ERROR 404
      RestaurantMiddleware.restaurantHasNoOrders, // ¿ TIENE PEDIDOS ? PORQUE SI TIENE, NO SE PUEDE ELIMINAR
      RestaurantMiddleware.checkRestaurantOwnership, // ¿ ES TUYO ?
      RestaurantController.destroy) // SI CUMPLE CON LAS CONDICIONES, SE BORRA

  app.route('/restaurants/:restaurantId/orders') // PEDIDOS DE UN RESTAURANTE EN PARTICULAR
    .get(
      isLoggedIn,
      hasRole('owner'),
      checkEntityExists(Restaurant, 'restaurantId'),
      RestaurantMiddleware.checkRestaurantOwnership,
      OrderController.indexRestaurant) // EL CONTROLADOR ENCARGADO DE OBTENER LOS PEDIDOS DE UN RESTAURANTE EN PARTICULAR

  app.route('/restaurants/:restaurantId/products') // PRODUCTOS DE UN RESTAURANTE EN PARTICULAR
    .get(
      checkEntityExists(Restaurant, 'restaurantId'),
      ProductController.indexRestaurant) // EL CONTROLADOR ENCARGADO DE OBTENER LOS PRODUCTOS DE UN RESTAURANTE EN PARTICULAR

  app.route('/restaurants/:restaurantId/analytics') // ANALYTICS DE UN RESTAURANTE EN PARTICULAR, COMO EL TIEMPO PROMEDIO DE SERVICIO
    .get(
      isLoggedIn,
      hasRole('owner'),
      checkEntityExists(Restaurant, 'restaurantId'),
      RestaurantMiddleware.checkRestaurantOwnership,
      OrderController.analytics) // ESTO ESTA EXPLICADO EN EL CONTROLADOR DE PEDIDOS

  app.route('/restaurants/:restaurantId/reviews')
    .get(
      checkEntityExists(Restaurant, 'restaurantId'),
      ReviewController.index)
    .post(
      isLoggedIn,
      hasRole('customer'),
      checkEntityExists(Restaurant, 'restaurantId'),
      userHasPlacedOrderInRestaurant,
      checkCustomerHasNotReviewed,
      ReviewValidation.create,
      handleValidation,
      ReviewController.create)

  app.route('/restaurants/:restaurantId/reviews/:reviewId') // ESTOS SON LOS DE REVIEW YA
    .put(
      isLoggedIn,
      hasRole('customer'),
      checkEntityExists(Restaurant, 'restaurantId'),
      checkEntityExists(Review, 'reviewId'),
      checkReviewOwnership,
      checkReviewBelongsToRestaurant,
      ReviewValidation.update,
      handleValidation,
      ReviewController.update)
    .delete(
      isLoggedIn,
      hasRole('customer'),
      checkEntityExists(Restaurant, 'restaurantId'),
      checkEntityExists(Review, 'reviewId'),
      checkReviewOwnership,
      checkReviewBelongsToRestaurant,
      ReviewController.destroy)
}
}


export default loadFileRoutes
