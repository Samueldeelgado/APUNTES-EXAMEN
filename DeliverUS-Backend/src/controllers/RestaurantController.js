import { Restaurant, Product, RestaurantCategory, ProductCategory } from '../models/models.js'
// LO DE ARRIBA ES COMO HEMOS NOMBRADO A LOS MODELOS EN EL MODELS.JS, QUE ENGLOBA TODOS LOS MODELOS
// NOSOTROS COMO TAL SOLO HEMOS PRACTICADO CON EL MODELO DE RESTAURANTE

const index = async function (req, res) { // INDEX ES EL GET DE RESTAURANTES ORDENADOS POR CATEGORIA
  // REQ ES LO QUE SE RECIBE EN LA PETICION, Y RES ES LO QUE SE DEVUELVE EN LA RESPUESTA
  try {
    const restaurants = await Restaurant.findAll( // NO SIGUE HASTA QUE SE OBTENGAN LOS RESTAURANTES
                                                  // RESTAURANT ES EL MODELO Y RESTAURANTS ES EL NOMBRE QUE LE DAMOS A LA VARIABLE QUE VA A CONTENER LOS RESTAURANTES OBTENIDOS
                                                  // FINDALL ES DE LA LIBRERIA DE SEQUELIZE
      {
        attributes: { exclude: ['userId'] }, // NO SE USA PORQUE ES INFORACION QUE NO QUEREMOS QUE SE VEA PUBLICAMENTE
                                             // USER ID VIENE DEL MODELO
        include:
      {
        model: RestaurantCategory, // ES LA ASOCIACION
        as: 'restaurantCategory' // PORQUE EN RESTAURANT.JS SE LE PUSO ESE NOMBRE
      },
        order: [[{ model: RestaurantCategory, as: 'restaurantCategory' }, 'name', 'ASC']] // ORDENAMOS POR NOMBRE DE CATEGORIA DE RESTAURANTE, ASCENDENTE
      }
    )
    res.json(restaurants) // DEVUELVE LOS RESTAURANTES EN FORMATO JSON
  } catch (err) { 
    res.status(500).send(err) // SI HAY UN ERROR, DEVUELVE UN ERROR 500 CON EL MENSAJE DE ERROR
  }
}

const indexOwner = async function (req, res) { // INDEXOWNER ES IGUAL QUE EL INDEX PERO SOLO LOS DEL USUARIO ACTUAL
  try {
    const restaurants = await Restaurant.findAll(
      {
        attributes: { exclude: ['userId'] },
        where: { userId: req.user.id }, // AHI SE DICE EL USUARIO ACTUAL
        include: [{
          model: RestaurantCategory,
          as: 'restaurantCategory'
        }]
      })
    res.json(restaurants)
  } catch (err) {
    res.status(500).send(err)
  }
}

const create = async function (req, res) { // CREATE ES EL POST DE RESTAURANTES
  const newRestaurant = Restaurant.build(req.body)
  try { // TRY SIRVE PARA INTENTAR HACER ALGO, Y SI HAY UN ERROR, SE CAPTURA EN EL CATCH Y EL PROGRAMA PUEDE SEGUIR 
    newRestaurant.userId = req.user.id // usuario actualmente autenticado
    const restaurant = await newRestaurant.save()
    res.json(restaurant)
  } catch (err) {
    res.status(500).send(err)
  }
}

const show = async function (req, res) { // LA DIFERENCIA CON INDEXOWNER ES QUE ESTE MUESTRA UN RESTAURANTE EN PARTICULAR, MIENTRAS QUE INDEXOWNER MUESTRA TODOS LOS RESTAURANTES DEL USUARIO ACTUAL
  try {
    const restaurant = await Restaurant.findByPk(req.params.restaurantId, { // LO BUSCAMOS POR ID
      attributes: { exclude: ['userId'] },
      include: [{
        model: Product,
        as: 'products',
        include: { model: ProductCategory, as: 'productCategory' }
      },
      {
        model: RestaurantCategory,
        as: 'restaurantCategory'
      }],
      order: [[{ model: Product, as: 'products' }, 'order', 'ASC']]
    }
    )
    res.json(restaurant)
  } catch (err) {
    res.status(500).send(err)
  }
}

const update = async function (req, res) { // UPDATE ES EL PUT DE RESTAURANTES, SE ACTUALIZA UN RESTAURANTE EN PARTICULAR, Y SE DEVUELVE EL RESTAURANTE ACTUALIZADO
  try {
    await Restaurant.update(req.body, { where: { id: req.params.restaurantId } }) // UPDATE ES DE LA LIBRERIA DE SEQUELIZE
    const updatedRestaurant = await Restaurant.findByPk(req.params.restaurantId)
    res.json(updatedRestaurant)
  } catch (err) {
    res.status(500).send(err)
  }
}

const destroy = async function (req, res) { // DESTROY ES EL DELETE DE RESTAURANTES, SE ELIMINA UN RESTAURANTE EN PARTICULAR  
  try {
    const result = await Restaurant.destroy({ where: { id: req.params.restaurantId } })
    let message = ''
    if (result === 1) {
      message = 'Successfully deleted restaurant id.' + req.params.restaurantId
    } else {
      message = 'Could not delete restaurant.'
    }
    res.json(message)
  } catch (err) {
    res.status(500).send(err)
  }


  /////// MAS CONTROLADORESSSSSS ////////
  async index (req, res) { // TODAS LAS REVIEWS DE UN RESTAURANTE
    try {
      const reviews = await Review.findAll({
        where: { restaurantId: req.params.restaurantId},
        attributes: { exclude: ['id'] },
        include: {
          model: Restaurant, 
          as: 'restaurant'
        }
      })        
      res.json(reviews) 
    } catch (err) { 
      res.status(500).send(err) 
    }
  },

  async create (req, res) { // DEJAR UNA REVIEW EN UN RESTAURANTE ESPECIFICO
    try {
      // 1. Creamos el borrador con las estrellas y el texto que manda el usuario
      const newReview = Review.build(req.body)

      // 2. Le pegamos el ID del restaurante (sacado de la URL)
      newReview.restaurantId = req.params.restaurantId

      // 3. Le pegamos el ID del usuario (sacado de su sesión/token)
      newReview.userId = req.user.id

      // 4. Lo guardamos definitivamente en la base de datos
      await newReview.save()

      res.json(newReview)
    } catch (err) {
      res.status(500).send(err)
    }
  },

  async update (req, res) { // EDITAR UNA REVIEW EN ESPECIFICO
    try {
      // 1. Buscamos la review exacta usando el ID de la URL
      const review = await Review.findByPk(req.params.reviewId)

      // 2. Actualizamos esa review mágica y directamente con lo que viene en el formulario (req.body)
      const updatedReview = await review.update(req.body)

      // 3. Devolvemos la review ya modificada al cliente
      res.json(updatedReview)

    } catch (err) {
      res.status(500).send(err)
    }
  },

  async destroy (req, res) { // BORRAR UNA REVIEW EN ESPECIFICO
    try {
      // 1. Buscamos la review que el usuario quiere fulminar
      const review = await Review.findByPk(req.params.reviewId)

      // 2. Activamos la autodestrucción
      await review.destroy()

      // 3. Confirmamos que todo ha ido bien (podemos devolver un mensaje de éxito)
      res.json({ message: 'Review eliminada correctamente' })

    } catch (err) {
      res.status(500).send(err)
    }
  }

  ///////////////// HASTA AQUI 
}

const RestaurantController = { // ESTE OBJETO ES EL QUE SE EXPORTA, Y CONTIENE LAS FUNCIONES QUE SE USAN EN LAS RUTAS DE RESTAURANTES, COMO EL INDEX, CREATE, SHOW, UPDATE Y DESTROY
  index,
  indexOwner,
  create,
  show,
  update,
  destroy
}
export default RestaurantController
