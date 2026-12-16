using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Producto_PrecioData
    {
        // 1. REGISTRAR PRECIO DE PRODUCTO
        public static bool registrarProductoPrecio(Producto_Precio oPrecio)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_producto_precios_registrar {oPrecio.id_producto}, {oPrecio.id_lista}, {oPrecio.precio}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR PRECIO DE PRODUCTO
        public static bool actualizarProductoPrecio(Producto_Precio oPrecio)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_producto_precios_actualizar {oPrecio.id_producto}, {oPrecio.id_lista}, {oPrecio.precio}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR PRECIO DE PRODUCTO
        public static bool eliminarProductoPrecio(int idProducto, int idLista)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_producto_precios_eliminar {idProducto}, {idLista}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR PRECIOS DE PRODUCTOS
        public static List<Producto_Precio> Listar()
        {
            List<Producto_Precio> oLista = new List<Producto_Precio>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_producto_precios_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Producto_Precio()
                    {
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        id_lista = Convert.ToInt32(dr["id_lista"]),
                        precio = Convert.ToDecimal(dr["precio"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER PRECIO POR ID_PRODUCTO E ID_LISTA
        public static List<Producto_Precio> Obtener(int idProducto, int idLista)
        {
            List<Producto_Precio> oLista = new List<Producto_Precio>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_producto_precios_consultar @id_producto = {idProducto}, @id_lista = {idLista}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Producto_Precio()
                    {
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        id_lista = Convert.ToInt32(dr["id_lista"]),
                        precio = Convert.ToDecimal(dr["precio"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}