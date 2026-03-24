import { Model } from 'sequelize'
import moment from 'moment'

const loadModel = (sequelize, DataTypes) => { // CREAMOS EL MODELO DEL RESTAURANTE 
  class Restaurant extends Model { // HEREDAMOS LA CLASE MODEL DE SEQUELIZE
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate (models) { // ASOCIACIONES, SIRVEN PARA INDICAR QUE UN RESTAURANTE PERTENECE A UNA CATEGORIA, 
    // Y QUE UN RESTAURANTE PERTENECE A UN USUARIO, Y QUE UN RESTAURANTE TIENE MUCHOS PRODUCTOS, Y QUE UN RESTAURANTE 
    // TIENE MUCHOS PEDIDOS
      // define association here
      Restaurant.belongsTo(models.RestaurantCategory, { foreignKey: 'restaurantCategoryId', as: 'restaurantCategory' })
      Restaurant.belongsTo(models.User, { foreignKey: 'userId', as: 'user' })
      Restaurant.hasMany(models.Product, { foreignKey: 'restaurantId', as: 'products' })
      Restaurant.hasMany(models.Order, { foreignKey: 'restaurantId', as: 'orders' })
    }

    async getAverageServiceTime () { // SON METODOS PERSONALIZADOS, COMO FUNCIONES 
      try {
        const orders = await this.getOrders() // CONST LO QUE HACE ES OBTENER LOS PERDIDOS DEL RESTAURANTE
        const serviceTimes = orders.filter(o => o.deliveredAt).map(o => moment(o.deliveredAt).diff(moment(o.createdAt), 'minutes'))
        return serviceTimes.reduce((acc, serviceTime) => acc + serviceTime, 0) / serviceTimes.length
      } catch (err) {
        return err
      }
    }
  }
  Restaurant.init({ // PARECIDO A LA MIGRACION PERO ESTA VEZ EN VEZ DE EN MARIADB, LO HACEMOS EN SEQUELIZE, Y EN VEZ 
  // DE SEQUELIZE.STRING, USAMOS DataTypes.STRING, Y ASI CON TODOS LOS TIPOS DE DATOS. ASI JAVASCRIPT SABE QUE TIPO DE DATOS ESPERAR
    name: {
      allowNull: false,
      type: DataTypes.STRING
    },
    description: DataTypes.TEXT,
    address: {
      allowNull: false,
      type: DataTypes.STRING
    },
    postalCode: {
      allowNull: false,
      type: DataTypes.STRING
    },
    url: DataTypes.STRING,
    shippingCosts: {
      allowNull: false,
      type: DataTypes.DOUBLE
    },
    averageServiceMinutes: DataTypes.DOUBLE,
    email: DataTypes.STRING,
    phone: DataTypes.STRING,
    logo: DataTypes.STRING,
    heroImage: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM,
      values: [
        'online',
        'offline',
        'closed',
        'temporarily closed'
      ]
    },
    restaurantCategoryId: {
      allowNull: false,
      type: DataTypes.INTEGER
    },
    userId: {
      allowNull: false,
      type: DataTypes.INTEGER
    },
    createdAt: {
      allowNull: false,
      type: DataTypes.DATE,
      defaultValue: new Date()
    },
    updatedAt: {
      allowNull: false,
      type: DataTypes.DATE,
      defaultValue: new Date()
    }
  }, {
    sequelize,
    modelName: 'Restaurant'
  }) // SE PONE LO MISMO QUE EN LA MIGRACION 
  return Restaurant
}
export default loadModel
