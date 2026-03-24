import { Restaurant, Order } from '../models/models.js'
// IMPORTAMOS LOS MODELOS DE RESTAURANTE Y PEDIDO, PORQUE LOS MIDDLEWARES DE ABAJO NECESITAN ACCEDER A LA BASE DE DATOS 

const checkRestaurantOwnership = async (req, res, next) => { // ASYNC PORQUE VA A ACCEDER A LA BASE DE DATOS, Y SI HAY UN ERROR, SE CAPTURA EN EL CATCH
  // REQ ES LO QUE SE RECIBE EN LA PETICION, Y RES ES LO QUE SE DEVUELVE EN LA RESPUESTA, Y NEXT ES PARA PASAR AL SIGUIENTE MIDDLEWARE O CONTROLADOR SI TODO ESTA BIEN
  try {
    const restaurant = await Restaurant.findByPk(req.params.restaurantId)
    if (req.user.id === restaurant.userId) {
      return next() // QUE NO HAY NINGUN PROBLEMA, Y PASA AL SIGUIENTE MIDDLEWARE O CONTROLADOR
    }
    return res.status(403).send('Not enough privileges. This entity does not belong to you')
  } catch (err) {
    return res.status(500).send(err)
  }
}
const restaurantHasNoOrders = async (req, res, next) => {
  try {
    const numberOfRestaurantOrders = await Order.count({
      where: { restaurantId: req.params.restaurantId }
    })
    if (numberOfRestaurantOrders === 0) { 
      return next()
    }
    return res.status(409).send('Some orders belong to this restaurant.')
  } catch (err) {
    return res.status(500).send(err.message)
  }
}

const userHasPlacedOrderInRestaurant = async (req, res, next) => { //HACER ESTA
  try {
    // Le pedimos a la BD que "cuente" los pedidos de este usuario en este restaurante
    const numberOfOrders = await Order.count({
      where: { 
        userId: req.user.id, 
        restaurantId: req.params.restaurantId 
      }
    })

    // Si el contador es mayor que 0, significa que sí ha pedido. ¡Le dejamos pasar!
    if (numberOfOrders > 0) {
      return next()
    }

    // Si es 0, le cortamos el paso con un error 403 (Prohibido)
    return res.status(403).send('Tienes que tener un pedido para hacer una review')
  } catch (err) {
    return res.status(500).send(err.message)
  }
}

const checkCustomerHasNotReviewed = async (req, res, next) => { // QUE NO HA DEJADO UNA REVIEW ANTERIORMENTE
  try {
    // Le pedimos a la BD que "cuente" cuántas reviews tiene este usuario en este restaurante
    const numberOfReviews = await Review.count({
      where: { 
        userId: req.user.id, 
        restaurantId: req.params.restaurantId 
      }
    })

    // Si el contador es exactamente 0, significa que es su primera vez. ¡Le dejamos pasar!
    if (numberOfReviews === 0) { 
      return next()
    }

    // Si es 1 (o más), le cortamos el paso con un error 409 (Conflicto)
    return res.status(409).send('You have already published a review for this restaurant.')
  } catch (err) {
    return res.status(500).send(err.message)
  }
}

const checkReviewOwnership = async (req, res, next) => {
  try {
    const review = await Review.findByPk(req.params.reviewId)
    // Cuidado aquí: asegúrate de usar el nombre exacto de tu columna (userId o customerId)
    if (review.userId === req.user.id) {
      return next()
    }
    return res.status(403).send('You do not have permission to modify this review.')
  } catch (err) {
    return res.status(500).send(err.message)
  }
}

const checkReviewBelongsToRestaurant = async (req, res, next) => {
  const { restaurantId, reviewId } = req.params

  try {
    const review = await Review.findByPk(reviewId)

    // El comparador doble es intencionado por la diferencia de tipo de datos string vs integer
    // eslint-disable-next-line eqeqeq
    if (review.restaurantId != restaurantId) {
      return res.status(409).json({ error: 'Review does not belong to the specified restaurant.' })
    }

    next()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
} 

export { checkRestaurantOwnership, restaurantHasNoOrders }
