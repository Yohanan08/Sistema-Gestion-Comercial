using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class ProductoData
    {
        // 1. REGISTRAR PRODUCTO
        public static bool registrarProducto(Producto oProducto)
        {
            ConexionBD objEst = new ConexionBD();
            int esQuimico = oProducto.es_quimico ? 1 : 0;
            int activo = oProducto.activo ? 1 : 0;
            string ficha = string.IsNullOrEmpty(oProducto.ficha_tecnica_url) ? "NULL" : $"'{oProducto.ficha_tecnica_url}'";
            string desc = string.IsNullOrEmpty(oProducto.descripcion) ? "NULL" : $"'{oProducto.descripcion}'";

            string sentencia = $"EXECUTE usp_productos_registrar '{oProducto.referencia}', '{oProducto.nombre}', '{oProducto.unidad_medida}', {oProducto.precio_base}, {desc}, {ficha}, {esQuimico}, {oProducto.stock_minimo}, {oProducto.stock_actual}, {activo}";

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

        // 2. ACTUALIZAR PRODUCTO
        public static bool actualizarProducto(Producto oProducto)
        {
            ConexionBD objEst = new ConexionBD();
            int esQuimico = oProducto.es_quimico ? 1 : 0;
            int activo = oProducto.activo ? 1 : 0;
            string ficha = string.IsNullOrEmpty(oProducto.ficha_tecnica_url) ? "NULL" : $"'{oProducto.ficha_tecnica_url}'";
            string desc = string.IsNullOrEmpty(oProducto.descripcion) ? "NULL" : $"'{oProducto.descripcion}'";

            string sentencia = $"EXECUTE usp_productos_actualizar {oProducto.id_producto}, '{oProducto.referencia}', '{oProducto.nombre}', {desc}, '{oProducto.unidad_medida}', {oProducto.precio_base}, {ficha}, {esQuimico}, {oProducto.stock_minimo}, {oProducto.stock_actual}, {activo}";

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

        // 3. ELIMINAR PRODUCTO
        public static bool eliminarProducto(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_productos_eliminar {id}";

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

        // 4. LISTAR PRODUCTOS
        public static List<Producto> Listar()
        {
            List<Producto> oLista = new List<Producto>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_productos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Producto()
                    {
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        referencia = dr["referencia"].ToString(),
                        nombre = dr["nombre"].ToString(),
                        unidad_medida = dr["unidad_medida"].ToString(),
                        precio_base = Convert.ToDecimal(dr["precio_base"]),
                        ficha_tecnica_url = dr["ficha_tecnica_url"]?.ToString(),
                        es_quimico = Convert.ToBoolean(dr["es_quimico"]),
                        stock_minimo = Convert.ToInt32(dr["stock_minimo"]),
                        stock_actual = Convert.ToInt32(dr["stock_actual"]),
                        activo = Convert.ToBoolean(dr["activo"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER PRODUCTO POR ID
        public static List<Producto> Obtener(int id)
        {
            List<Producto> oLista = new List<Producto>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_productos_consultar @id_producto = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Producto()
                    {
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        referencia = dr["referencia"].ToString(),
                        nombre = dr["nombre"].ToString(),
                        descripcion = dr["descripcion"]?.ToString(),
                        unidad_medida = dr["unidad_medida"].ToString(),
                        precio_base = Convert.ToDecimal(dr["precio_base"]),
                        ficha_tecnica_url = dr["ficha_tecnica_url"]?.ToString(),
                        es_quimico = Convert.ToBoolean(dr["es_quimico"]),
                        stock_minimo = Convert.ToInt32(dr["stock_minimo"]),
                        stock_actual = Convert.ToInt32(dr["stock_actual"]),
                        activo = Convert.ToBoolean(dr["activo"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}